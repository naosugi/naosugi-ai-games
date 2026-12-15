/* ROBOTS CODE 画面・ブロック編集・保存・遊んだ記録 */
(function () {
  var VERSION = 'v1.5';
  var LS_SAVE = 'robocode_save', LS_LOG = 'robocode_log';
  // 思いがけないエラー：あそべなくなったままにしないで、読みこみなおし・セーブを直す を出す（いちばん先に用意する）
  var errShown = false, crashLog = null;
  function crashFixSave() {
    // こわれていそうなところ（ストーリー・とちゅうのプログラム）をすてて、クリアとバッジは残す。元のデータは控えに取っておく
    try {
      var raw = localStorage.getItem(LS_SAVE);
      if (raw) localStorage.setItem(LS_SAVE + '_bak', raw);
      var o = null; try { o = JSON.parse(raw || 'null'); } catch (x) {}
      var keep = { v: 1, st: {}, skip: {}, seen: {} };
      if (o && typeof o === 'object') {
        ['skin', 'unlockAll', 'se', 'bgm', 'speed'].forEach(function (k) { if (o[k] != null && typeof o[k] !== 'object') keep[k] = o[k]; });
        if (o.st && typeof o.st === 'object' && !Array.isArray(o.st)) for (var id in o.st) {
          var r = o.st[id]; if (!r || typeof r !== 'object' || Array.isArray(r) || id.indexOf('story-') === 0) continue;
          var c = {}; ['c', 'p', 's', 'f', 'w', 'pz', 'pzRun', 'best', 'lay', 'bb', 'hs', 'skipped'].forEach(function (k) { if (r[k] != null && typeof r[k] !== 'object') c[k] = r[k]; });
          keep.st[id] = c;
        }
        if (o.seen && typeof o.seen === 'object' && !Array.isArray(o.seen)) keep.seen = o.seen;
      }
      localStorage.setItem(LS_SAVE, JSON.stringify(keep));
    } catch (x) {}
    location.reload();
  }
  function showCrash(msg) {
    if (errShown) return; errShown = true;
    try {
      var d = document.createElement('div');
      d.id = 'crash';
      d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,16,32,.85);padding:20px';
      var bs = 'font-size:15px;padding:10px 14px;border-radius:12px;border:0;margin:4px 4px 0 0;';
      d.innerHTML = '<div style="background:#fff;color:#222;border-radius:16px;padding:18px;max-width:340px;font-size:15px;line-height:1.6">' +
        '<b>うまく動かなくなりました</b><p style="margin:8px 0">まず「読みこみなおす」をためしてね。何度も止まるときは「セーブを直す」。クリアしたステージとバッジは残り、ストーリーと、とちゅうのプログラムは消えます。</p>' +
        '<p style="font-size:11px;color:#777;word-break:break-all;margin:0 0 6px">' + String(msg).replace(/[<&]/g, '').slice(0, 200) + '</p>' +
        '<button id="crReload" style="' + bs + 'background:#2d7ff9;color:#fff">読みこみなおす</button>' +
        '<button id="crFix" style="' + bs + 'background:#f0a020;color:#fff">セーブを直す</button>' +
        '<button id="crClose" style="' + bs + 'background:#ddd">とじる</button></div>';
      (document.body || document.documentElement).appendChild(d);
      document.getElementById('crReload').onclick = function () { location.reload(); };
      document.getElementById('crFix').onclick = function () { if (confirm('ストーリーと、とちゅうのプログラムを消して直します。いい？')) crashFixSave(); };
      document.getElementById('crClose').onclick = function () { d.remove(); }; // とじたら、このあいだはもう出さない
      if (crashLog) crashLog(String(msg).slice(0, 120));
    } catch (x) {}
  }
  // あそびに関係ないエラーでは出さない：ResizeObserver の知らせ、ほかのサイトや拡張機能のスクリプト、音の自動再生のことわり など
  function ignorable(msg, file) {
    msg = String(msg || '');
    if (/ResizeObserver|Script error|NotAllowedError|AbortError|play\(\) |user (didn't|did not) interact|The play\(\) request|NotSupportedError/i.test(msg)) return true;
    if (file && file.indexOf(location.href.split('#')[0].split('?')[0]) !== 0) return true; // このページ以外のスクリプト
    return false;
  }
  window.addEventListener('error', function (e) {
    if (!e.error || ignorable(e.message, e.filename)) { if (crashLog && e.message) crashLog('(出さない) ' + String(e.message).slice(0, 100)); return; }
    showCrash((e.message || '') + (e.lineno ? ' @' + e.lineno : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    if (!(r instanceof Error) || ignorable((r.name || '') + ' ' + r.message)) { if (crashLog) crashLog('(出さない) ' + String(r && (r.name + ' ' + r.message) || r).slice(0, 100)); return; }
    showCrash(r.message);
  });
  SIM.prepare(STAGES.concat(ARENAS, COOPS, PRACTICE.filter(function (p) { return !p.vs; })));
  var BY_ID = {}, AR_ID = {};
  STAGES.forEach(function (s, i) { s.index = i; BY_ID[s.id] = s; });
  ARENAS.forEach(function (a, i) { a.aindex = i; AR_ID[a.id] = a; });
  var CO_ID = {}, VS_ID = {};
  COOPS.forEach(function (c, i) { c.cindex = i; c.aindex = -1; CO_ID[c.id] = c; });
  VERSUS.forEach(function (v, i) { v.vindex = i; VS_ID[v.id] = v; });
  var PR_ID = {};
  PRACTICE.forEach(function (p) { PR_ID[p.id] = p; });
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 保存 ---------- */
  function defSave() { return { v: 1, st: {}, skip: {}, skin: 'default', unlockAll: false, se: true, bgm: true, speed: 1, seen: {} }; }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  // 読みこんだセーブの形をととのえる（形のちがうところはすてる。こわれたセーブで止まらないように）
  function cleanSave(d) {
    ['st', 'skip', 'seen'].forEach(function (k) { if (!isObj(d[k])) d[k] = {}; });
    for (var id in d.st) {
      var r = d.st[id];
      if (!isObj(r)) { delete d.st[id]; continue; }
      if (r.last != null && !isObj(r.last) && !Array.isArray(r.last)) delete r.last;
      if (r.rounds != null && !(Array.isArray(r.rounds) && r.rounds.every(isObj))) delete r.rounds;
    }
    if (typeof d.skin !== 'string') d.skin = 'default';
    if (typeof d.speed !== 'number' || !(d.speed > 0) || d.speed > 8) d.speed = 1;
    ['se', 'bgm', 'unlockAll'].forEach(function (k) { if (typeof d[k] !== 'boolean') d[k] = k !== 'unlockAll' ? d[k] !== false && d[k] !== 0 : !!d[k]; });
    if (d.story != null) d.story = cleanStory(d.story);
    if (d.story == null) delete d.story;
    ['pr', 'pn', 'vsCfg'].forEach(function (k) { if (d[k] != null && !isObj(d[k])) delete d[k]; });
    if (d.split != null && typeof d.split !== 'number') delete d.split;
    return d;
  }
  function cleanStory(S) {
    if (!isObj(S) || !Array.isArray(S.roster)) return null;
    var types = { carrier: 1, builder: 1, weapon: 1 };
    S.roster = S.roster.filter(function (r) { return isObj(r) && types[r.t] && typeof r.id === 'number'; });
    if (!S.roster.length) return null;
    S.roster.forEach(function (r) { if (typeof r.n !== 'number') r.n = 1; if (!Array.isArray(r.prog) && !isObj(r.prog)) r.prog = []; });
    var n = STORY.stages.length;
    if (typeof S.si !== 'number' || !(S.si >= 0)) S.si = 0;
    S.si = Math.min(n, Math.floor(S.si));
    if (typeof S.pts !== 'number' || !isFinite(S.pts)) S.pts = 0;
    if (!isObj(S.owned)) S.owned = {};
    if (typeof S.pw !== 'number' || !(S.pw >= 0)) S.pw = 0;
    S.pw = Math.min(STORY.power.length - 1, Math.floor(S.pw));
    if (S.jars != null && (typeof S.jars !== 'number' || !(S.jars >= 0))) S.jars = 0;
    var ids = {}; S.roster.forEach(function (r) { ids[r.id] = 1; });
    if (S.deploy != null && !(Array.isArray(S.deploy) && S.deploy.length && S.deploy.every(function (id) { return ids[id]; }))) S.deploy = null;
    if (S.dslots != null && !(Array.isArray(S.dslots) && S.dslots.every(function (p) { return Array.isArray(p) && p.length >= 2; }))) delete S.dslots;
    if (typeof S.nid !== 'number') S.nid = Math.max.apply(null, S.roster.map(function (r) { return r.id; })) + 1;
    return S;
  }
  function loadSave() {
    try { var s = JSON.parse(localStorage.getItem(LS_SAVE) || 'null'); if (isObj(s) && s.v === 1) { var d = defSave(); for (var k in s) d[k] = s[k]; return cleanSave(d); } } catch (e) {}
    return defSave();
  }
  var save = loadSave();
  function writeSave() { try { localStorage.setItem(LS_SAVE, JSON.stringify(save)); } catch (e) {} }
  // v0.8：「短い」が必要でなくなったチャレンジは、前にクリアしていれば合格にする（先へ進めるように）
  (function () {
    var ch = false;
    for (var id in save.st) { var s0 = save.st[id], st0 = BY_ID[id]; if (st0 && s0.c && !s0.p && !st0.required) { s0.p = 1; ch = true; } }
    if (ch) writeSave();
  })();
  function sst(id) { return save.st[id] || (save.st[id] = {}); }
  // 2人で協力してじっせんのステージを遊ぶときは、1人のときと別に保存する（プログラム・とちゅうのウェーブ・クリアの印）
  function skey(st) { return st.id + (G.coop && !st.coop ? '_2p' : ''); }

  /* ---------- 遊んだ記録 ---------- */
  var logArr = (function () { try { var a = JSON.parse(localStorage.getItem(LS_LOG) || '[]'); if (Array.isArray(a)) return a.filter(isObj); } catch (e) {} return []; })();
  function log(ev) {
    ev.t = Date.now(); logArr.push(ev);
    if (logArr.length > 3000) logArr.splice(0, logArr.length - 3000);
    try { localStorage.setItem(LS_LOG, JSON.stringify(logArr)); } catch (e) {}
  }

  /* ---------- ブロックの定義 ---------- */
  var OPDEF = {
    fwd: { label: '前に進む', ico: '⬆', num: 'n', unit: 'マス' },
    right: { label: '右を向く', ico: '↱' },
    left: { label: '左を向く', ico: '↰' },
    jump: { label: 'ジャンプ', ico: '⤴' },
    pick: { label: '持つ', ico: '✋' },
    drop: { label: '下ろす', ico: '⬇' },
    place: { label: '置く', ico: '🧱', where: true },
    dig: { label: 'こわす', ico: '⛏', where: true },
    wait: { label: '待つ', ico: '⏳', num: 'n', unit: 'ターン' },
    rep: { label: 'くり返す', ico: '🔁', num: 'n', unit: '回', cont: true },
    attack: { label: 'こうげき', ico: '💥' },
    energy: { label: 'ためる', ico: '⚡' },
    if: { label: 'もし', ico: '❓', cont: true, cond: true },
    ifelse: { label: 'もし／ちがうなら', ico: '❓' },
    while: { label: 'の間 くり返す', ico: '🔄', cont: true, cond: true },
    until: { label: 'まで待つ', ico: '⏸', cond: true },
    set: { label: 'にする', ico: '📝' },
    add: { label: 'に足す', ico: '➕' },
    sub: { label: 'から引く', ico: '➖' },
    call: { label: 'を使う', ico: '📦' },
    ret: { label: '答えにしてもどる', ico: '↩' },
    signal: { label: '合図を出す', ico: '🚩' },
    say: { label: 'とびらに言う', ico: '💬' },
    swap: { label: '左のはこを前ととりかえる', ico: '🔀' },
    write: { label: 'パネルに書く', ico: '✏️' },
    wd: { label: '4次元へ進む', ico: '🌀' },
    waitSig: { label: '合図まで待つ', ico: '⏱' }
  };
  var VARS = { apple: '🍎りんご', banana: '🍌バナナ', grape: '🍇ぶどう', melon: '🍈メロン', cherry: '🍒さくらんぼ' };
  var SIGS = { red: '赤', blue: '青', yellow: '黄色' };
  var OPL = { '+': '＋', '-': '－', '×': '×', '÷': '÷', '%': '余り' };
  var WHERE = { front: '前', below: '前の下', above: '前の上' };
  var ROBOT_NAME = { carrier: '運ぶロボ', builder: '工事ロボ', weapon: '武器ロボ' };
  var ROBOT_ICO = { carrier: '📦', builder: '🔨', weapon: '⚔️' };
  var ROBOT_ROLE = { carrier: '荷物を「持つ」「下ろす」ができる', builder: 'ブロックを「置く」「こわす」ができる', weapon: '「こうげき」でビームを出せる' };
  var CONDS = {
    wallF: ['前がかべ', '前がかべじゃない'],
    holeF: ['前があな', '前があなじゃない'],
    pathF: ['前に道がある', '前に道がない'],
    enemyF: ['前（5マス以内）に敵がいる', '前（5マス以内）に敵がいない'],
    rockF: ['前に岩がある', '前に岩がない'],
    targetF: ['前にねらえるものがある', '前にねらえるものがない'],
    cargoF: ['前に荷物がある', '前に荷物がない'],
    carry: ['荷物を持っている', '荷物を持っていない'],
    safeF: ['前が安全', '前が危ない'],
    atGoal: ['ゴールにいる', 'ゴールにいない'],
    enemyLeft: ['敵が残っている', '敵がもういない'],
    'mark:R': ['足もとが右矢印', '足もとが右矢印じゃない'],
    'mark:L': ['足もとが左矢印', '足もとが左矢印じゃない'],
    'mark:J': ['足もとがジャンプ矢印', '足もとがジャンプ矢印じゃない'],
    big: ['とびらが「もっと大きい」', 'とびらが「もっと大きい」じゃない'],
    small: ['とびらが「もっと小さい」', 'とびらが「もっと小さい」じゃない'],
    opened: ['とびらが開いた', 'とびらがまだ開いていない'],
    boxLF: ['左にはこがある', '左にはこがない'],
    pathW: ['4次元の先に道がある', '4次元の先に道がない'],
    rivalF: ['前に相手のロボットがいる', '前に相手のロボットがいない'],
    treasureF: ['前に宝がうまっている', '前に宝がうまっていない']
  };
  var VALS = { hp: '前の強さ', energy: 'エネルギー', x: 'ロボットのx', z: 'ロボットのz', turn: 'いまのターン', box: '前のはこの数', boxR: '右ななめ前のはこの数', dist: '前の的までのきょり', ans: 'とびらの答え', letter: '前の文字', armor: '前のかたさ', boxL: '左のはこの数', boxLL: '2つ左のはこの数', boxLLL: '3つ左のはこの数', boxNext: '左ななめ前のはこの数', tries: '残りの回数', w: 'ロボットのw', lx: '世界の中のx' };
  var CMPS = ['=', '<', '>', '≠', '≦', '≧'];
  var CMPL = { '=': '＝', '<': '＜', '>': '＞', '≠': '≠', '≦': '≦', '≧': '≧' };

  function range(st, op, tab) {
    var r = st.ranges || {};
    if (tab === 'weapon' && r['w' + op]) return r['w' + op];
    if (r[op]) return r[op];
    return op === 'rep' ? [1, 10] : op === 'energy' ? [1, 3] : op === 'cmp' || op === 'val' ? [0, 20] : op === 'arg' ? [0, 9] : [1, 9];
  }
  function exprText(e, hide) {
    if (!e) return '0';
    if (hide) return '？';
    if (e.k === 'num') return String(e.v);
    if (e.k === 'sense') return VALS[e.v] || e.v;
    if (e.k === 'var') return VARS[e.v] || e.v;
    if (e.k === 'param') return e.v;
    if (e.k === 'op') return '(' + exprText(e.a) + ' ' + OPL[e.o] + ' ' + exprText(e.b) + ')';
    if (e.k === 'call') return e.f + '(' + (e.args || []).map(function (x) { return exprText(x); }).join(', ') + ')の答え';
    return '?';
  }
  function condKey(c) {
    if (!c) return { key: 'wallF', neg: 0 };
    if (c.k === 'not' && c.a && c.a.k === 'sense') return { key: c.a.v + (c.a.arg ? ':' + c.a.arg : ''), neg: 1 };
    if (c.k === 'sense') return { key: c.v + (c.arg ? ':' + c.arg : ''), neg: 0 };
    return { key: 'cmp', neg: 0 };
  }
  function condText(c, hide) {
    var k = condKey(c);
    if (k.key === 'cmp') { var cc = c.k === 'not' ? c.a : c; return exprText(cc.a, false) + ' ' + CMPL[cc.o] + ' ' + exprText(cc.b, hide); }
    return condL(k.key)[k.neg];
  }
  // 条件の名前。「前に岩がある」は、そのステージにあるもの（岩・クリスタル）に合わせて言いかえる
  function condL(key) {
    if (key === 'rockF' && G.st) {
      var tk = targetKinds(G.st), cr = tk.crystal || tk.hidden;
      if (cr && !tk.rock) return ['前にクリスタルがある', '前にクリスタルがない'];
      if (cr && tk.rock) return ['前に岩かクリスタルがある', '前に岩かクリスタルがない'];
    }
    return CONDS[key] || [key, key + 'じゃない'];
  }
  function nodeText(n, hide) {
    var d = OPDEF[n.op] || { label: n.op };
    if (n.op === 'if') return 'もし ' + condText(n.c, hide) + ' なら';
    if (n.op === 'while') return condText(n.c, hide) + ' の間 くり返す';
    if (n.op === 'until') return condText(n.c, hide) + ' まで待つ';
    if (n.op === 'energy') return 'ためる ' + (n.o === '+' ? '＋' : n.o) + exprText(n.e, hide);
    if (n.op === 'set') return (VARS[n.v] || n.v) + ' を ' + exprText(n.e, hide) + ' にする';
    if (n.op === 'add') return (VARS[n.v] || n.v) + ' に ' + exprText(n.e, hide) + ' を足す';
    if (n.op === 'sub') return (VARS[n.v] || n.v) + ' から ' + exprText(n.e, hide) + ' を引く';
    if (n.op === 'call') return n.f + ' を使う' + (n.args && n.args.length ? '（' + n.args.map(function (a) { return exprText(a, hide); }).join(', ') + '）' : '');
    if (n.op === 'ret') return exprText(n.e, hide) + ' を答えにしてもどる';
    if (n.op === 'say') return 'とびらに ' + exprText(n.e, hide) + ' と言う';
    if (n.op === 'write') return 'パネルに ' + exprText(n.e, hide) + ' と書く';
    if (n.op === 'wd') return '4次元の' + (n.dir < 0 ? '後ろ' : '前') + 'へ進む';
    if (n.op === 'signal') return '合図「' + (SIGS[n.s] || n.s) + '」を出す';
    if (n.op === 'waitSig') return '合図「' + (SIGS[n.s] || n.s) + '」まで待つ';
    var s = d.label;
    if (d.where) s += '［' + (hide ? '？' : WHERE[n.where]) + '］';
    if (d.num) s += ' ' + exprText(n.n, hide) + (n.op === 'fwd' ? '' : d.unit);
    return s;
  }
  function progText(list, hide, ind) {
    ind = ind || '';
    return list.map(function (n) {
      var line = ind + nodeText(n, hide);
      if (n.body) line += '\n' + (n.body.length ? progText(n.body, hide, ind + '　　') : ind + '　　（からっぽ）');
      if (n.els) line += '\n' + ind + 'ちがうなら' + '\n' + (n.els.length ? progText(n.els, hide, ind + '　　') : ind + '　　（からっぽ）');
      return line;
    }).join('\n');
  }
  function shortText(list) {
    return list.map(function (n) {
      var s = nodeText(n);
      if (n.body) s += '{' + shortText(n.body) + (n.els ? '|' + shortText(n.els) : '') + '}';
      return s;
    }).join(' / ');
  }

  /* ---------- 画面きりかえ ---------- */
  var canvas = $('c');
  VIEW.init(canvas);
  var screen = '';
  function show(name) {
    screen = name;
    ['scTitle', 'scSolo', 'scStory', 'scSelect', 'scGame', 'scMake', 'scArena', 'scParty'].forEach(function (id) { $(id).classList.toggle('hidden', id !== name); });
    canvas.style.zIndex = '';
    canvas.style.visibility = name === 'scSelect' || name === 'scMake' || name === 'scArena' || name === 'scParty' || name === 'scSolo' || name === 'scStory' ? 'hidden' : 'visible';
    VIEW.setInteractive(name === 'scGame');
    $('ver').classList.toggle('hidden', name !== 'scTitle');
  }
  function toast(msg, ms) {
    var t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); t.style.opacity = 1;
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.style.opacity = 0; setTimeout(function () { t.classList.add('hidden'); }, 300); }, ms || 1800);
  }
  var modalOnClose = null;
  function modal(html, opt) {
    opt = opt || {};
    $('mbox').onclick = null;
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
    id: 'title',
    h: ['..1111..', '.122221.', '11233211', '12344321', '12344321', '11233211', '.122221.', '..1111..'],
    robots: [{ t: 'carrier', at: [2, 5, 1] }, { t: 'builder', at: [5, 2, 3] }, { t: 'weapon', at: [2, 2, 2] }],
    enemies: [{ t: 'normal', at: [5, 5], d: 3 }],
    goal: [4, 3], cargos: [[1, 3]], clear: []
  };
  function anyProgress() { for (var k in save.st) if (save.st[k].p) return true; return false; }
  /* ---------- ドット絵のアイコン（絵文字は機械によって見え方がちがうので使わない） ---------- */
  var PX_COL = { k: '#1d2440', w: '#ffffff', b: '#3d8bff', r: '#ff5a5a', y: '#ffd34d', g: '#56c25a', G: '#2f8f3a', o: '#ff9a3d', n: '#8a5a2a' };
  var PX = {
    solo: ['....kk....', '....yk....', '.kkkkkkkk.', '.kbbbbbbk.', '.kbwkbwkb.', '.kbbbbbbk.', '.kbbkkbbk.', '.kkkkkkkk.', '..kb..bk..', '..kk..kk..'],
    duo: ['.y......y.', '.k......k.', 'kkkk..kkkk', 'kbbk..krrk', 'kwbk..kwrk', 'kbbk..krrk', 'kkkk..kkkk', 'kbbk..krrk', 'kkkk..kkkk', '.kk....kk.'],
    help: ['..kkkkkk..', '.kyyyyyyk.', '.kyykkyyk.', '.kkkkkyyk.', '....kyyk..', '...kyyk...', '...kkkk...', '...kyyk...', '...kkkk...', '..........'],
    stage: ['.kk.......', '.kyk......', '.kyyk.....', '.kyyyk....', '.kyk......', '.kk.......', '.k.....GG.', '.k....GggG', 'gggggggggg', 'GGGGGGGGGG'],
    arena: ['........kk', '.......kwk', '......kwk.', '.k...kwk..', '..k.kwk...', '...kok....', '...kok....', '..kok.k...', '.kok...k..', 'kk........'],
    story: ['..........', '.kkkk.kkkk', '.kwwk.kwwk', '.kwwkkkwwk', '.kwwkbkwwk', '.kwwkbkwwk', '.kwwkbkwwk', '.kkkkbkkkk', '....kk....', '..........'],
    carrier: ['..........', '..kkkkkk..', '..koooook.', '..koknook.', '..koooook.', '..kkkkkk..', '.kbbbbbbk.', '.kbwbbwbk.', '.kkkkkkkk.', '..kk..kk..'],
    weapon: ['....kkk...', '....kyk...', '..kkkkkkk.', '..kbbbbbk.', 'kkkbwbwbk.', 'kyykbbbbk.', 'kkkbbbbbk.', '..kkkkkkk.', '..kb...bk.', '..kk...kk.'],
    builder: ['.kkk......', '.kyyk.....', '.kyyyk....', '..kkkkk...', '..kgggggk.', '..kgwgwgk.', '..kgggggk.', '..kkkkkkk.', '..kg...gk.', '..kk...kk.'],
    make: ['......kkk.', '.....kyyyk', '....kyyyk.', '...kkkkk..', '..kok.....', '.kok......', 'kok..kkkkk', 'kk...kgggk', '.....kgggk', '.....kkkkk'],
    lock: ['...kkkk...', '..kk..kk..', '..k....k..', '..k....k..', '.kkkkkkkk.', '.kyyyyyyk.', '.kyykkyyk.', '.kyykkyyk.', '.kyyyyyyk.', '.kkkkkkkk.']
  };
  function pxSvg(name) {
    var g = PX[name], h = '<svg viewBox="0 0 10 10" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">';
    g.forEach(function (row, y) { row.split('').forEach(function (c, x) { if (PX_COL[c]) h += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + PX_COL[c] + '"/>'; }); });
    return h + '</svg>';
  }
  function pxFill(root) { Array.prototype.forEach.call((root || document).querySelectorAll('i.px[data-px]'), function (e) { if (!e.firstChild) e.innerHTML = pxSvg(e.dataset.px); }); }
  function pxIcon(name) { return '<i class="px">' + pxSvg(name) + '</i>'; }

  /* ---------- 1人モード：ステージモード と じっせんモード ---------- */
  // 1人モード：つづきから と、4つの入口（ステージ・じっせん・ストーリー・ステージを作る）。1画面に入るようにする
  function showSolo() {
    show('scSolo'); AUDIO.playBgm('title');
    var cur = currentStage(), started = anyProgress(), ao = arenaModeRec();
    var main = STAGES.filter(function (s) { return !chapterOf(s).extra; }), nPass = main.filter(function (s) { return passed(s.id); }).length;
    var nAr = ARENAS.filter(function (a) { return save.st[a.id] && save.st[a.id].c; }).length;
    var stTxt = save.story && save.story.si != null ? (save.story.si >= STORY.stages.length ? 'クリアずみ' : 'つづき：ステージ' + (save.story.si + 1)) : '';
    function card(key, icon, title, sub, em, soon) {
      return '<button class="so-card" data-so="' + key + '">' + pxIcon(icon) + '<div><b>' + title + '</b><span>' + sub + '</span>' + (em ? '<em' + (soon ? ' class="soon"' : '') + '>' + em + '</em>' : '') + '</div></button>';
    }
    $('soList').innerHTML =
      '<button class="so-cont" data-so="cont"><span>' + (started ? 'つづきから' : 'はじめから') + '</span><b>' + esc(sname(cur)) + '　' + esc(cur.name.replace('チャレンジ：', '').replace('バグ直し：', '')) + '</b><i>▶</i></button>' +
      '<div class="so-grid">' +
      card('stage', 'stage', 'ステージ', '1つずつクリアして、プログラムをおぼえる', nPass + ' / ' + main.length + ' クリア') +
      card('arena', 'arena', 'じっせん', '広いマップで、ポイントをきそう', ao ? nAr + ' / ' + ARENAS.length + ' クリア' : 'おすすめ：3章のあと', !ao) +
      card('story', 'story', 'ストーリー', 'ロボット村を守る長いお話', stTxt || (ao ? STORY.stages.length + 'ステージ' : 'おすすめ：3章のあと'), !stTxt && !ao) +
      card('make', 'make', 'ステージを作る', '自分でステージを作って、友だちとこうかん', '') +
      '</div>' +
      '<div class="so-mini"><button class="btn" data-so="zukan">ずかん</button><button class="btn" data-so="skin">着せかえ</button><button class="btn" data-so="help">あそびかた</button><button class="btn" data-so="set">せってい</button></div>';
  }
  $('soList').addEventListener('click', function (e) {
    var c = e.target.closest('[data-so]'); if (!c) return;
    var k = c.dataset.so;
    AUDIO.sfx('tap');
    if (k === 'cont') { openStage(currentStage().id); return; }
    if (k === 'stage') { G.selCh = null; showSelect(); return; }
    if (k === 'make') { openMaker(); return; }
    if (k === 'zukan') { openZukan(); return; }
    if (k === 'skin') { openSkins(); return; }
    if (k === 'help') { openHelp(); return; }
    if (k === 'set') { openSettings(); return; }
    var go = k === 'story' ? showStory : function () { G.arenaFrom = 'solo'; showArena(); };
    if (arenaModeRec() || (k === 'story' && save.story)) go();
    else earlyOk(k, (k === 'story' ? 'ストーリーモード' : 'じっせんモード') + 'は、ステージの3章（武器ロボとこうげき）まで終わってからがおすすめ。', go);
  });
  $('soBack').addEventListener('click', function () { AUDIO.sfx('tap'); showTitle(); });

  function showTitle() {
    show('scTitle');
    VIEW.setRobotSkin(save.skin);
    var w = SIM.load(TITLE_STAGE);
    VIEW.build(TITLE_STAGE, w, { title: true, skin: 'grass' });
    VIEW.setHost($('scTitle'));
    pxFill($('scTitle'));
    AUDIO.playBgm('title');
  }
  $('tStart').addEventListener('click', function () { AUDIO.sfx('tap'); showSolo(); });
  $('tSet').addEventListener('click', openSettings);

  /* ---------- ステージ選択 ---------- */
  var BANDS = {
    grass: 'linear-gradient(90deg,#5cc04a,#bfe86a)', forest: 'linear-gradient(90deg,#2f8a4a,#7dcf6a)',
    volcano: 'linear-gradient(90deg,#7a2b2b,#ff7a3d)', village: 'linear-gradient(90deg,#5cc04a,#ffd34d)',
    desert: 'linear-gradient(90deg,#d99a3a,#ffe2a0)', snow: 'linear-gradient(90deg,#7fa8dd,#eef6ff)',
    factory: 'linear-gradient(90deg,#4f5866,#ffb020)', sky: 'linear-gradient(90deg,#5fb8ff,#ffffff)',
    ocean: 'linear-gradient(90deg,#1f7fd0,#7ff0e0)', castle: 'linear-gradient(90deg,#5a4fa8,#ffd34d)',
    library: 'linear-gradient(90deg,#7a5236,#e8c07a)', cave: 'linear-gradient(90deg,#1e2433,#7fe9ff)',
    city: 'linear-gradient(90deg,#50565f,#ffb08a)', space: 'linear-gradient(90deg,#070a1a,#b48cff)',
    lab: 'linear-gradient(90deg,#8fa0b5,#e8f6ff)', hyper: 'linear-gradient(90deg,#40307a,#ff7ac8)', vault: 'linear-gradient(90deg,#2b2f3a,#ffd34d)'
  };
  function passed(id) { var s = save.st[id]; return !!(s && s.p); }
  // v1.4から全部のステージを最初から遊べる。「1つ前をクリアした」ステージを、おすすめの順番として出す
  function recommended(st) { return st.index === 0 || passed(st.id) || passed(STAGES[st.index - 1].id); }
  // おすすめより先へ進むときに1回だけ聞く（同じものは2回聞かない）
  function earlyOk(key, msg, go) {
    if (save.seen['early_' + key]) return go();
    modal('<h3>まだ早いかも</h3><p>' + msg + '</p><p class="small">それでも遊べるよ。むずかしかったら、もどってきてね。</p><div class="mrow"><button class="btn primary" data-act="eGo">やってみる</button><button class="btn" data-act="close">やめる</button></div>');
    modalActs.eGo = function () { save.seen['early_' + key] = 1; writeSave(); closeModal(); go(); };
    modalActs.close = closeModal;
  }
  function lastMain() { var m = STAGES.filter(function (s) { return !chapterOf(s).extra; }); return m[m.length - 1]; }
  // いま遊ぶステージ：一番先までクリアしたところの次（あとから前に足したステージにもどさない）
  function currentStage() {
    var last = -1;
    for (var i = 0; i < STAGES.length; i++) if (passed(STAGES[i].id)) last = i;
    for (var j = last + 1; j < STAGES.length; j++) if (!passed(STAGES[j].id)) return STAGES[j];
    for (var k = 0; k < STAGES.length; k++) if (!passed(STAGES[k].id)) return STAGES[k];
    return STAGES[STAGES.length - 1];
  }
  // ステージ一覧：上の章タブで章をえらび、その章のステージだけを出す（長いスクロールをなくす）
  function showSelect(ch) {
    show('scSelect');
    VIEW.stopTitle();
    AUDIO.playBgm('title');
    var cur = currentStage(), mainDone = passed(lastMain().id);
    if (ch != null) G.selCh = ch;
    if (G.selCh == null || !CHAPTERS.some(function (c) { return c.ch === G.selCh; })) G.selCh = cur.ch;
    var nExtra = 0, tabs = CHAPTERS.map(function (c) {
      var ss = STAGES.filter(function (s) { return s.ch === c.ch; }), np = ss.filter(function (s) { return passed(s.id); }).length;
      var lbl = c.extra ? 'おまけ' + (++nExtra) : c.ch + '章';
      return '<button class="ch-tab' + (c.ch === G.selCh ? ' on' : '') + (np === ss.length ? ' done' : '') + (c.ch === cur.ch ? ' now' : '') + (c.extra ? ' ex' : '') + '" data-ch="' + c.ch + '"><b>' + lbl + '</b><small>' + np + '/' + ss.length + '</small></button>';
    }).join('');
    var c = chapterOf({ ch: G.selCh }), h = '';
    h += '<div class="chap"><h2>' + (c.extra ? 'おまけ ' : c.ch + '章 ') + esc(c.name) + '<small>' + esc(c.sub) + '</small></h2><div class="band" style="background:' + (BANDS[c.skin] || BANDS.grass) + '"></div>';
    if (c.extra && !mainDone) h += '<div class="small" style="color:#6a4a00;margin:0 0 8px">クリア後のおまけ。14章まで終わってからがおすすめ</div>';
    h += '<div class="tiles">';
    STAGES.filter(function (s) { return s.ch === c.ch; }).forEach(function (s) {
      var ss = save.st[s.id] || {}, soon = !recommended(s);
      h += '<button class="tile' + (s.challenge ? ' chal' : '') + (s.bug ? ' bug' : '') + (soon ? ' soon' : '') + (s === cur ? ' cur' : '') + '" data-st="' + s.id + '">' +
        '<div class="no">' + esc(sname(s)) + '</div><div class="nm">' + esc(s.name.replace('チャレンジ：', '🏆').replace('バグ直し：', '')) + '</div>' +
        '<div class="bdg"><i class="c' + (ss.c ? ' on' : '') + '">✓</i><i class="s' + (ss.s ? ' on' : '') + '">◆</i><i class="f' + (ss.f ? ' on' : '') + '">⚡</i></div></button>';
    });
    h += '</div>' + arenaStrip(c) + '</div>';
    var ci = CHAPTERS.indexOf(c), prev = CHAPTERS[ci - 1], next = CHAPTERS[ci + 1];
    h += '<div class="ch-nav">' + (prev ? '<button class="btn" data-ch="' + prev.ch + '">◀ ' + (prev.extra ? 'まえ' : prev.ch + '章') + '</button>' : '<span></span>') + (next ? '<button class="btn" data-ch="' + next.ch + '">' + (next.extra ? 'おまけ' : next.ch + '章') + ' ▶</button>' : '<span></span>') + '</div>';
    h += '<div class="sel-legend">✓クリア　◆短い（ブロックが少ない）　⚡速い（ターンが少ない）</div>';
    $('sTabs').innerHTML = tabs;
    $('sList').innerHTML = h;
    $('sList').scrollTop = 0;
    var on = $('sTabs').querySelector('.ch-tab.on');
    if (on) setTimeout(function () { var t = $('sTabs'); t.scrollLeft = on.offsetLeft - (t.clientWidth - on.offsetWidth) / 2; }, 20);
  }
  $('sTabs').addEventListener('click', function (e) {
    var t = e.target.closest('[data-ch]'); if (!t) return;
    AUDIO.sfx('tap'); showSelect(+t.dataset.ch);
  });
  $('sList').addEventListener('click', function (e) {
    var chb = e.target.closest('[data-ch]');
    if (chb) { AUDIO.sfx('tap'); showSelect(+chb.dataset.ch); return; }
    if (e.target.closest('[data-party]')) { AUDIO.sfx('tap'); G.partyFrom = 'select'; showParty(); return; }
    if (e.target.closest('[data-arena]')) {
      AUDIO.sfx('tap'); G.arenaFrom = 'select'; showArena(); return;
    }
    var t = e.target.closest('.tile'); if (!t) return;
    var st = BY_ID[t.dataset.st];
    AUDIO.sfx('tap');
    if (recommended(st)) openStage(st.id);
    else earlyOk(st.id, '「' + esc(sname(currentStage())) + ' ' + esc(currentStage().name) + '」から順番にやるのがおすすめ。', function () { openStage(st.id); });
  });
  $('sBack').addEventListener('click', function () { AUDIO.sfx('tap'); showSolo(); });
  $('sSet').addEventListener('click', openSettings);
  $('sHelp').addEventListener('click', openHelp);
  $('tHelp').addEventListener('click', openHelp);
  $('tParty').addEventListener('click', function () { AUDIO.sfx('tap'); G.partyFrom = 'title'; showParty(); });

  /* ---------- ゲーム ---------- */
  var G = { st: null, proj: {}, tab: 'r0', tabs: [], prog: [], sel: { p: null, b: null, i: 0 }, selBy: {}, undo: [], redo: [], cur: '', running: false, step: false, stopReq: false, busy: false, outs: null, pat: 0, viewPat: 0, records: null, idx: 0, result: null, dirty: false, range: false, ra: null, t0: 0, runs: 0 };
  var gView = $('gView'), gProg = $('gProg');
  if (window.ResizeObserver) new ResizeObserver(function () { if (screen === 'scGame' || screen === 'scTitle') VIEW.resize(); }).observe(gView);
  if (window.ResizeObserver) new ResizeObserver(function () { if (screen === 'scTitle') VIEW.resize(); }).observe($('scTitle'));

  function sname(st) { return st.label || st.id; } // 画面に出すステージ番号（バグ直しは「5-🔧」）
  function chapterOf(st) { if (st.story) return { ch: 0, name: 'ストーリー', skin: st.skin || 'grass' }; if (st.custom) return { ch: 0, name: '自分のステージ', skin: st.skin || 'grass' }; for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].ch === st.ch) return CHAPTERS[i]; return CHAPTERS[0]; }
  function tabInfo(key) { for (var i = 0; i < G.tabs.length; i++) if (G.tabs[i].key === key) return G.tabs[i]; return G.tabs[0]; }
  function tabLabel(t) {
    if (t.kind === 'weapon') return '⚡ビーム';
    if (t.kind === 'turret') return '🗼タレット';
    if (t.kind === 'func') return '📦関数' + t.key + (t.params && t.params.length ? '（' + t.params.join(',') + '）' : '');
    if (t.shared) return '🤖' + t.rids.length + '台いっしょ';
    var pool = G.tabs;
    if (G.vs) pool = SIM.tabsFor(G.st).filter(function (x) { var r = G.st.robots[x.rids[0]]; return x.kind === 'robot' && r && !r.helper && r.team === G.st.robots[t.rids[0]].team; });
    var same = pool.filter(function (x) { return x.kind === 'robot' && x.type === t.type; });
    return ROBOT_ICO[t.type] + ROBOT_NAME[t.type] + (same.length > 1 ? (same.indexOf(t) + 1) : '');
  }
  function funcDef(name) { return (G.st.funcs || []).filter(function (f) { return f.name === name; })[0]; }
  function paletteFor(t) {
    var st = G.st;
    if (t.kind === 'weapon') return st.wpalette || [];
    if (t.kind === 'turret') return st.tpalette || [];
    if (t.kind === 'func') { var fd = funcDef(t.key); if (fd && fd.palette) return fd.palette; if (st.fpalette) return st.fpalette; }
    if (Array.isArray(st.palette)) return st.palette;
    return st.palette[t.type] || st.palette[t.key] || [];
  }
  function projSpecStr() { return JSON.stringify({ p: SIM.projectSpec(G.proj), t: G.tab }); }
  // 3Dの画面が作れないとき（Safari でタブをたくさん開いているときなど）の案内
  function glNotice() {
    modal('<h3>3Dの画面が作れませんでした</h3><p>iPad や iPhone の Safari では、タブをたくさん開いていると作れないことがあります。ほかのタブ（とくに、このゲームを開いているほかのタブ）を閉じてから「もう一度」をタップしてね。</p><p class="small">それでもだめなときは、Safari をいったん終わらせてから開きなおしてね。セーブは消えません。</p><div class="mrow"><button class="btn primary" data-act="glTry">もう一度</button><button class="btn" data-act="glReload">読みこみなおす</button></div>');
    modalActs.glTry = function () {
      if (VIEW.glRetry()) { closeModal(); toast('3Dの画面が作れたよ'); log({ e: 'gl', v: 'retry-ok' }); glRedraw(); }
      else toast('まだ作れない。ほかのタブを閉じてみてね', 2600);
    };
    modalActs.glReload = function () { location.reload(); };
  }
  function glReady() { if (VIEW.glOk() || VIEW.glRetry()) return true; glNotice(); return false; }
  window.addEventListener('pagehide', function () { VIEW.glRelease(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); }); // 「もどる」でページにもどったとき（3Dの画面は返してある）
  // 3Dを作りなおしたあと、いまの画面をかきなおす
  function glRedraw() {
    try {
      if (screen === 'scGame' && G.st && !G.running) resetWorld(true);
      else if (screen === 'scTitle' || !screen) showTitle();
    } catch (x) {}
  }
  // タブにもどったとき：作れていない、または中身がなくなったままなら、作りなおす
  function glCheck() {
    if (document.hidden || (G && G.running)) return;
    if (VIEW.glOk() && !VIEW.glLost()) return;
    var was = VIEW.glOk() ? 'lost' : 'none';
    if (VIEW.glReset()) { log({ e: 'gl', v: was + '-reset-ok' }); glRedraw(); }
    else log({ e: 'gl', v: was + '-reset-fail' });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(glCheck, 800); });
  // 章クリアの帯：画面の真ん中に「N章 クリア！」と章の名前、次の章の名前。タップか2.4秒で次へ
  function chapterBanner(st, done) {
    var c = chapterOf(st), ci = CHAPTERS.indexOf(c), nx = CHAPTERS[ci + 1];
    bigBanner(c.ch + '章', 'クリア！', c.name, nx && !nx.extra ? 'つぎは ' + nx.ch + '章「' + nx.name + '」' : nx ? 'ステージモードぜんぶクリア！' : '', BANDS[c.skin] || BANDS.grass, done);
  }
  // 大事な区切りの帯（章クリア・ストーリーのさいご・仲間がふえた）
  function bigBanner(small, big, sub, em, band, done) {
    var d = document.createElement('div'), fin = false;
    d.className = 'ch-banner';
    d.innerHTML = '<div class="cb-band" style="background:' + band + '"><div class="cb-in"><small>' + esc(small) + '</small><b>' + esc(big) + '</b><span>' + esc(sub) + '</span>' +
      (em ? '<em>' + esc(em) + '</em>' : '') + '</div></div>';
    document.body.appendChild(d);
    AUDIO.sfx('unlock');
    function end() { if (fin) return; fin = true; d.classList.add('out'); setTimeout(function () { d.remove(); done(); }, 260); }
    d.addEventListener('click', end);
    setTimeout(end, 2400);
  }
  function openStage(id, opt) {
    if (!glReady()) return;
    var st = typeof id === 'string' ? (BY_ID[id] || AR_ID[id] || CO_ID[id] || PR_ID[id]) : id;
    id = st.id;
    if (BY_ID[id] === st) G.selCh = st.ch; // ステージ一覧にもどったとき、この章を出す
    opt = opt || {};
    G.coop = !!(opt.coop || st.coop); G.vs = opt.vs || null; G.lessonOk = false;
    (st.enemies || []).concat.apply([], (st.tests || []).map(function (t) { return t.enemies || []; })).concat(st.enemies || []).forEach(function (e) { save.seen['en_' + e.t] = 1; });
    (st.spawns || []).forEach(function (sp) { save.seen['en_' + (sp[3] || 'normal')] = 1; });
    SIM.tabsFor(st).forEach(function (t) { if (t.type) save.seen['rb_' + t.type] = 1; });
    var tk = targetKinds(st); for (var k in tk) save.seen['tg_' + k] = 1;
    G.st = st;
    G.tabs = SIM.tabsFor(st);
    var ss = st.lesson ? {} : sst(skey(st));
    G.proj = SIM.normProject(st, G.vs ? G.vs.proj : st.lesson ? [] : (ss.last || st.initial || []));
    // じっせんモード：もうのりきったラウンド（ウェーブ）のプログラム
    G.rounds = st.arena && Array.isArray(ss.rounds) && ss.rounds.length < roundsOf(st) ? ss.rounds.slice() : [];
    G.base = null;
    G.tab = G.tabs[0].key; G.prog = G.proj[G.tab];
    G.selBy = {};
    G.sel = { p: null, b: null, i: G.prog.length };
    G.cur = projSpecStr();
    G.undo = []; G.redo = []; G.range = false; G.ra = null;
    G.runs = 0; G.t0 = Date.now(); G.viewPat = 0; G.told = {}; G.told[G.tab] = 1; G.beams = []; G.moving = null;
    show('scGame');
    applySplit();
    VIEW.setRobotSkin(save.skin);
    VIEW.stopTitle();
    VIEW.setHost(gView);
    VIEW.setFocus(0);
    resetWorld(true);
    if (G.vs) { vsOpened(); return; }
    $('gName').innerHTML = st.custom ? esc(st.name) + '<small>自分で作ったステージ</small>' : st.lesson ? '🔰 ' + esc(st.label + ' ' + st.name) + '<small>はじめての人のれんしゅう</small>' : G.coop ? '🤝 ' + esc(st.name) + '<small>2人で協力</small>' : st.story ? esc(st.name) + '<small>ストーリーモード</small>' : st.arena ? '⚔️ ' + esc(st.name) + '<small>じっせんモード ' + (st.aindex + 1) + '</small>' : esc(sname(st) + ' ' + st.name) + '<small>' + (chapterOf(st).extra ? 'おまけ ' : chapterOf(st).ch + '章 ') + esc(chapterOf(st).name) + '</small>';
    renderGoals(); renderTabs(); renderPalette(); renderProg(); setRunUI(false);
    $('bSpeed').textContent = '×' + save.speed;
    $('vCut').classList.toggle('on', VIEW.isCutaway());
    $('pRange').classList.remove('on');
    $('bRun').classList.toggle('pulse', !save.seen.ran);
    if (st.arena) {
      var nxt = st.waves ? '<br>🌊 ' + roundWord(st) + (G.rounds.length + 1) + '：' + esc(wavePreview(st, G.rounds.length)) : '';
      var mid = G.rounds.length ? '<br>（' + roundWord(st) + G.rounds.length + 'まで、のりきっているよ）' : '';
      showBubble('<b>' + (G.coop ? '🤝 ' : '⚔️ ') + esc(st.name) + '</b><br>🎯 <b>' + esc(missionText(st)) + '</b><br>' + (G.coop ? coopRoles() + '<br>' : '') + esc(st.intro) + '<br>🪙 はじめの持ち点 <b>' + st.points + '</b>' + (st.story ? '' : '　🎯 めやす ' + st.target.score + '点') + mid + nxt, 'info', [{ t: 'OK', act: 'introOk' }, { t: '📖 ルール', act: 'arRule' }]);
    }
    else if (st.lesson) showBubble('<b>🔰 ' + esc(st.label + ' ' + st.name) + '</b><br>' + esc(st.intro) + '<br>🎯 <b>' + esc(st.goalText) + '</b>', 'info', [{ t: 'はじめる', act: 'introOk' }]);
    else showBubble('<b>' + esc(sname(st) + ' ' + st.name) + '</b><br>' + esc(st.intro), 'info', [{ t: 'OK', act: 'introOk' }]);
    log({ e: 'start', s: id });
    AUDIO.playBgm(chapterOf(st).skin);
  }
  var busyCache = {};
  function busyFor(st, vi) {
    var key = st.id + '#' + vi;
    if (busyCache[key] && !st.custom) return busyCache[key]; // 自分で作るステージは id が同じなので、毎回作りなおす
    var busy = {};
    function mark(x, z) { busy[x + ',' + z] = 1; }
    try {
      var mr0 = SIM.modelRounds(st);
      var out = SIM.run(st, SIM.normProject(st, mr0.cur), vi, mr0.prior);
      out.records.forEach(function (rc) {
        rc.acts.forEach(function (a) { mark(a.from.x, a.from.z); if (a.to) mark(a.to.x, a.to.z); a.events.forEach(function (e) { if (e.x != null) mark(e.x, e.z); if (e.to) mark(e.to.x, e.to.z); }); });
        rc.en.forEach(function (e) { mark(e.from.x, e.from.z); if (e.to) mark(e.to.x, e.to.z); });
      });
      var w = SIM.load(st, vi);
      w.robots.forEach(function (r) { mark(r.x, r.z); });
      w.goals.concat(w.targets, w.switches, w.cargos, w.rocks, w.ghosts).forEach(function (o) { mark(o.x, o.z); });
      w.enemies.forEach(function (e) { mark(e.x, e.z); (e.path || []).forEach(function (p) { mark(p[0], p[1]); }); });
      Object.keys(w.marks).forEach(function (k) { busy[k] = 1; });
      Object.keys(w.magma).forEach(function (k) { var p = k.split(','); mark(+p[0], +p[2]); });
      (w.coins || []).concat(w.depots || [], w.gatesE || []).forEach(function (o) { mark(o.x, o.z); });
      if (w.defend) mark(w.defend.x, w.defend.z);
      if (w.base) for (var x = w.base.x0 - 1; x <= w.base.x0 + w.base.w; x++) for (var z = w.base.z0 - 1; z <= w.base.z0 + w.base.d; z++) mark(x, z);
    } catch (e) {}
    busyCache[key] = busy;
    return busy;
  }
  function patIndex() { return G.vs ? G.vs.layout : G.st.tests ? G.viewPat : null; }
  // じっせんモード：のりきったラウンドのあとの世界（ここから次のラウンドを始める）
  function arenaBase() {
    if (!G.st.arena || !G.rounds || !G.rounds.length) return null;
    if (!G.base) {
      var o = SIM.run(G.st, SIM.normProject(G.st, G.rounds[G.rounds.length - 1]), null, G.rounds.slice(0, -1));
      G.base = { world: o.world, pts: o.world.points, inv: o.world.inv, owned: SIM.ownedOps(G.st, G.rounds) };
    }
    return G.base;
  }
  function resetWorld(first) {
    var vi = patIndex();
    var bs = arenaBase();
    var w = bs ? bs.world : SIM.load(G.st, vi);
    G.tagKey = null; VIEW.setRobotTags([]); // 前のステージの名札を持ちこさない
    VIEW.build(SIM.variant(G.st, vi), w, { skin: chapterOf(G.st).skin, busy: busyFor(G.st, vi) });
    if (G.tabs) syncRobotTags();
    G.dirty = false;
    renderInfo(w.robots[Math.min(focusRid(), w.robots.length - 1)].y, w.inv, null);
    if (!first) clearMarks();
  }
  function focusRid() { var t = tabInfo(G.tab); return t && t.kind === 'robot' ? t.rids[0] : 0; }
  function renderInfo(h, inv, turn) {
    var s = G.st.arena ? '<span class="chip pts">🪙 ' + arPts() + '</span>' : '';
    if (G.vs) s = vsChip();
    if (G.st.arena && roundsOf(G.st) > 1) s += '<span class="chip rnd">' + roundWord(G.st) + ' ' + Math.min(G.rounds.length + 1, roundsOf(G.st)) + '/' + roundsOf(G.st) + (G.rounds.length && !G.running ? '<button class="rs" data-rs="1">⏮ 最初から</button>' : '') + '</span>';
    s += '<span class="chip">高さ ' + h + '</span>';
    if (G.st.inventory) s += '<span class="chip">置けるブロック 残り ' + inv + '</span>';
    if (turn != null) s += '<span class="chip">ターン ' + turn + '</span>';
    if (G.st.tests) {
      if (G.running) s += '<span class="chip">パターン ' + (G.pat + 1) + ' / ' + G.st.tests.length + '</span>';
      else {
        s += '<span class="chip pats">パターン';
        for (var i = 0; i < G.st.tests.length; i++) s += '<button class="pat' + (i === G.viewPat ? ' on' : '') + '" data-pat="' + i + '">' + (i + 1) + '</button>';
        s += '</span>';
      }
    }
    $('gInfo').innerHTML = s;
  }
  $('gInfo').addEventListener('click', function (e) {
    if (e.target.closest('[data-rs]')) { if (!G.running) { AUDIO.sfx('tap'); arRestart(); } return; }
    var b = e.target.closest('[data-pat]'); if (!b || G.running) return;
    G.viewPat = +b.dataset.pat; AUDIO.sfx('select'); resetWorld(); hideBubble();
  });
  function renderGoals() {
    var st = G.st, ss = st.lesson || st.vs ? {} : sst(skey(st));
    if (st.custom) { $('gGoals').innerHTML = ''; return; }
    if (st.lesson && !G.vs) { $('gGoals').innerHTML = '<div class="goal">🎯 ' + esc(st.goalText) + '</div>'; return; }
    if (G.vs) { $('gGoals').innerHTML = '<div class="goal">' + VS_GOAL[st.vs] + '</div>'; return; }
    if (st.arena) {
      var left = arBasePts() - arCost();
      var pc = $('gInfo').querySelector('.pts'); if (pc && !G.running) pc.textContent = '🪙 ' + left;
      $('gGoals').innerHTML = '<div class="goal">🎯<b>' + esc(missionShort(st)) + '</b></div><div class="goal' + (left < 0 ? ' req' : '') + '">🪙のこり<b>' + left + '</b></div>';
      return;
    }
    $('gGoals').innerHTML =
      '<div class="goal' + (ss.s ? ' on' : '') + (st.required === 'short' ? ' req' : '') + '">◆短い<b>' + st.target.blocks + '個</b></div>' +
      '<div class="goal' + (ss.f ? ' on' : '') + (st.required === 'fast' ? ' req' : '') + '">⚡速い' + (st.tests ? '（合計）' : '') + '<b>' + st.target.turns + 'ターン</b></div>';
  }
  // ロボットが2台以上のとき、ロボットごとに色を決めて、タブ・名札・足もとの輪をそろえる
  var ROBOT_COLORS = ['#2f7bff', '#ff7a1a', '#1fae5b', '#b04cff', '#e0465b', '#0aa5b8'];
  function robotTabs() { return G.tabs.filter(function (t) { return t.kind === 'robot' && !t.shared; }); }
  function robotColor(t) { var rt = robotTabs(); return !G.vs && rt.length > 1 && rt.indexOf(t) >= 0 ? ROBOT_COLORS[rt.indexOf(t) % ROBOT_COLORS.length] : null; }
  function syncRobotTags() {
    var tags = [], rt = robotTabs();
    if (!G.vs && rt.length > 1) rt.forEach(function (t) {
      var c = robotColor(t), name = ROBOT_NAME[t.type].replace('ロボ', ''), same = rt.filter(function (x) { return x.type === t.type; });
      t.rids.forEach(function (rid) { tags[rid] = { text: name + (same.length > 1 ? same.indexOf(t) + 1 : ''), color: c }; });
    });
    var key = JSON.stringify(tags);
    if (key !== G.tagKey) { G.tagKey = key; VIEW.setRobotTags(tags); }
    var cur = tabInfo(G.tab);
    VIEW.setActiveRobots(cur && cur.kind === 'robot' && !cur.shared && rt.length > 1 ? cur.rids : []);
  }
  function renderTabs() {
    var multi = G.tabs.length > 1;
    $('gTabs').classList.toggle('hidden', !multi);
    $('gTabs').innerHTML = G.tabs.map(function (t) {
      var n = SIM.countBlocks(G.proj[t.key]);
      var pb = t.kind === 'robot' && (G.vs || G.coop) ? '<i class="pb p' + tabPlayer(t) + '">' + esc(pShort(tabPlayer(t))) + '</i>' : '';
      var rc = robotColor(t);
      return '<button class="tab k-' + t.kind + (t.key === G.tab ? ' on' : '') + (rc ? ' rc' : '') + '" data-tab="' + t.key + '"' + (rc ? ' style="--rc:' + rc + '"' : '') + '>' + (rc ? '<i class="rcd"></i>' : '') + pb + esc(tabLabel(t)) + '<small>' + n + '</small></button>';
    }).join('');
    syncRobotTags();
    var cur = tabInfo(G.tab);
    $('gRobotName').textContent = multi ? (cur.kind === 'weapon' ? '⚡ ビームのプログラム' : tabLabel(cur)) : '🤖 ' + ROBOT_NAME[cur.type];
    if (G.vs && !multi && cur.kind === 'robot') $('gRobotName').innerHTML = '<i class="pb p' + tabPlayer(cur) + '">' + esc(pShort(tabPlayer(cur))) + '</i>' + esc(tabLabel(cur));
  }
  function switchTab(key, quiet) {
    if (key === G.tab || !G.proj[key]) return;
    if (G.moving) exitMove(true);
    dndCancel();
    G.selBy[G.tab] = G.sel;
    G.tab = key; G.prog = G.proj[key];
    G.sel = G.selBy[key] || { p: null, b: null, i: G.prog.length };
    if (G.range) exitRange();
    var t = tabInfo(key);
    if (t.kind === 'robot') VIEW.setFocus(t.rids[0]);
    if (!quiet) {
      if (G.running) G.manualTab = true;
      AUDIO.sfx('select');
      // はじめて見るタブでは、そのロボット（またはビーム）の役わりを出す
      if (!G.told[key]) {
        G.told[key] = 1;
        if (t.kind === 'robot' && !t.shared) toast(tabLabel(t) + '：' + ROBOT_ROLE[t.type]);
        else if (t.kind === 'weapon') toast('⚡ビーム：こうげきのたびに動いて、ビームの強さを決める');
      }
    }
    G.cur = projSpecStr(); // 「元にもどす」で、そのとき見ていたタブにもどるように
    renderTabs(); renderPalette(); renderProg();
  }
  $('gTabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    switchTab(b.dataset.tab);
  });
  // そのステージで初めて出てくるブロック（パレットに NEW を付ける）
  var NEWOPS = null;
  function allPal(st) {
    var o = [], p = st.palette;
    if (Array.isArray(p)) o = o.concat(p); else if (p) for (var k in p) o = o.concat(p[k]);
    o = o.concat(st.wpalette || [], st.fpalette || []);
    (st.funcs || []).forEach(function (f) { o = o.concat(f.palette || []); });
    return o;
  }
  function newOps(st) {
    if (!NEWOPS) {
      NEWOPS = {}; var seen = {};
      STAGES.forEach(function (s0) {
        var n = {};
        allPal(s0).forEach(function (op) { if (!seen[op]) { seen[op] = 1; n[op] = 1; } });
        NEWOPS[s0.id] = n;
      });
    }
    return st.custom || st.arena ? {} : NEWOPS[st.id] || {};
  }
  function renderPalette() {
    var t = tabInfo(G.tab), pal = paletteFor(t), h = '', nw = newOps(G.st), cnt = 0;
    function btn(op, cls, ico, label, isNew) {
      cnt++;
      var cb = G.st.arena ? '<i class="costb">' + (SIM.COST[op.split(':')[0] === 'ifelse' ? 'if' : op.split(':')[0]] || 1) + '</i>' : '';
      return '<button class="blk op-' + cls + (isNew ? ' new' : '') + '" data-op="' + op + '"><span class="ico">' + ico + '</span>' + label + (isNew ? '<i class="newb">NEW</i>' : '') + cb + '</button>';
    }
    pal.forEach(function (op) {
      var d = OPDEF[op];
      if (!d) return;
      if (op === 'call') {
        (G.st.funcs || []).forEach(function (f) { h += btn('call:' + f.name, 'call', '📦', f.name + (f.params && f.params.length ? '（' + f.params.join(',') + '）' : '') + ' を使う', nw.call); });
        return;
      }
      h += btn(op, op, d.ico, d.label + (d.where ? '［前］' : ''), nw[op]);
      if (op === 'if') h += btn('ifelse', 'if', OPDEF.ifelse.ico, OPDEF.ifelse.label, nw[op]);
    });
    var el = $('gPalette');
    el.innerHTML = h;
    // 1列に入りきらないときは2段にする（上の段から順に読めるように並べる）
    el.classList.remove('two'); el.style.gridTemplateColumns = '';
    if (cnt > 2 && el.scrollWidth > el.clientWidth + 2) {
      el.classList.add('two');
      el.style.gridTemplateColumns = 'repeat(' + Math.ceil(cnt / 2) + ', max-content)';
    }
    el.scrollLeft = 0;
    $('pRange').classList.toggle('hidden', !pal.some(function (o) { return OPDEF[o] && OPDEF[o].cont; }));
  }

  /* ---------- マップとプログラムの大きさ（さかい目を上下に動かす・タップで切りかえ） ---------- */
  window.addEventListener('resize', function () { if (screen === 'scGame' && G.st) renderPalette(); });
  function applySplit() { gView.style.setProperty('--split', (save.split || 40) + '%'); }
  (function () {
    var sp = $('gSplit'), st = null;
    sp.addEventListener('pointerdown', function (e) {
      st = { y: e.clientY, h: gView.getBoundingClientRect().height, moved: false };
      try { sp.setPointerCapture(e.pointerId); } catch (er) {}
      gView.classList.add('sizing'); e.preventDefault();
    });
    sp.addEventListener('pointermove', function (e) {
      if (!st) return;
      var dy = e.clientY - st.y;
      if (Math.abs(dy) > 5) st.moved = true;
      if (!st.moved) return;
      var H = $('scGame').getBoundingClientRect().height;
      save.split = Math.round(Math.max(18, Math.min(62, (st.h + dy) / H * 100)));
      applySplit();
    });
    function end(cancel) {
      if (!st) return;
      if (!st.moved && !cancel) { save.split = (save.split || 40) > 30 ? 22 : 40; applySplit(); AUDIO.sfx('tap'); }
      gView.classList.remove('sizing');
      writeSave(); st = null;
    }
    sp.addEventListener('pointerup', function () { end(false); });
    sp.addEventListener('pointercancel', function () { end(true); });
  })();

  /* ---------- プログラムの表示 ---------- */
  // 武器ロボの「ビーム」タブの上に出す説明
  function staticE(list, e) {
    e = e || 0;
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.op === 'energy' && n.e && n.e.k === 'num') {
        var v = n.e.v; if (G.st.emax) v = Math.max(0, Math.min(G.st.emax, v));
        e = n.o === '-' ? e - v : n.o === '+' ? e + v : v;
      } else if (n.op === 'rep' && n.n && n.n.k === 'num') {
        for (var k = 0; k < n.n.v; k++) { e = staticE(n.body, e); if (e === null) return null; }
      } else return null;
    }
    return e;
  }
  function beamsHtml() {
    if (!G.beams || !G.beams.length) return '';
    return '<span class="wl">' + (G.running ? '今のこうげき' : 'この前のこうげき') + '</span>' + G.beams.slice(-8).map(function (b) {
      return '<span class="wb' + (b.r === '✕' ? ' ng' : b.r === '💥' ? ' ok' : '') + '">⚡' + b.e + ' ' + b.r + '</span>';
    }).join('');
  }
  function targetKinds(st) {
    var k = {};
    [st].concat(st.tests || []).forEach(function (v) {
      (v.rocks || []).forEach(function (r) { k[r[4] ? 'hidden' : r[3] ? 'crystal' : 'rock'] = 1; });
      if ((v.enemies || []).length) k.enemy = 1;
    });
    return k;
  }
  var RULES = {
    rock: '🪨岩：ビームの強さの分だけ数がへる。0でこわれる',
    enemy: '👾敵：ビームの強さの分だけ数がへる。0でたおせる',
    crystal: '💎クリスタル：数とぴったり同じ強さでないと、はね返る',
    hidden: '❓ナゾのクリスタル：はずすと「もっと大きい／小さい」を教えてくれる'
  };
  function weaponCard() {
    var se = staticE(G.prog), tk = targetKinds(G.st);
    var h = '<div class="winfo"><div class="wexp">💥「こうげき」のたびに、ここが上から動く。ためた⚡の合計が<b>ビームの強さ</b>。</div>';
    h += '<div class="wnow">ビームの強さ<b>⚡' + (se === null ? '？' : se) + '</b>' + (se === null ? '<span>こうげきのときに決まる</span>' : '') + '</div>';
    h += '<div class="wlast">' + beamsHtml() + '</div>';
    var rs = ['rock', 'crystal', 'hidden', 'enemy'].filter(function (x) { return tk[x]; });
    if (rs.length) h += '<ul class="wrule">' + rs.map(function (x) { return '<li>' + RULES[x] + '</li>'; }).join('') + '</ul>';
    return h + '</div>';
  }
  function turretCard() {
    var c = (G.st.turret && G.st.turret.pdmg) || SIM.TURRET.pdmg;
    return '<div class="winfo"><div class="wexp">🗼 置いたタレットは、それぞれこのプログラムを1ターンに1つずつ動かす。はじめの向きは、置いたときの運ぶロボの向き。</div>' +
      '<ul class="wrule"><li>「こうげき」：前の5マス先までの、最初の敵か岩に ' + c + ' ダメージ</li><li>プログラムがからっぽのときは、まわり2マスの敵を自動でうつ（2ダメージ）</li><li>コストは、タレットがいくつあっても1回分</li></ul></div>';
  }
  function updateBeams() {
    var el = gProg.querySelector('.winfo .wlast'); if (el) el.innerHTML = beamsHtml();
  }
  function emptyHint() {
    var t = tabInfo(G.tab);
    if (G.tabs.length > 1 && t.kind === 'robot' && !t.shared) return tabLabel(t) + 'は' + ROBOT_ROLE[t.type] + '。下のブロックをタップして入れよう';
    return '下のブロックをタップして入れよう';
  }
  // ⚡ビームのタブがなく、強さが決まっているとき（ストーリー・じっせん・対戦）：武器ロボのタブに、いまの強さを出す
  // 答えを返す関数（式の中で使う関数）のタブ：ターンを使えないので、動くブロックは使えない
  var MOVE_OPS = { fwd: 1, right: 1, left: 1, jump: 1, pick: 1, drop: 1, place: 1, dig: 1, wait: 1, attack: 1, swap: 1, say: 1, write: 1, wd: 1, until: 1, waitSig: 1, signal: 1 };
  function exprTab() { var t = G.st && G.tab && tabInfo(G.tab); return !!(t && t.kind === 'func' && (G.st.fcalls || []).indexOf(t.key) >= 0); }
  function exprCard() {
    if (!exprTab()) return '';
    return '<div class="pw-card ex-card">📦 ' + esc(G.tab) + ' は<b>答えを返す関数</b><small>式の中で使うので、すぐに答えを出す。ターンを使えないので、進む・こうげきなどの動くブロックは入れられない（入れると、そこで止まる）</small></div>';
  }
  function powerCard() {
    var t = tabInfo(G.tab);
    if (!G.st || !G.st.power || t.kind !== 'robot' || t.type !== 'weapon') return '';
    var p = G.st.power, hp = (SIM.ENEMY.normal || {}).hp || 6;
    return '<div class="pw-card">⚡ビームの強さ <b>' + p + '</b>' + (G.st.story ? '（お店で上げられる）' : '') +
      '<small>ふつうの敵（強さ' + hp + '）は' + Math.ceil(hp / p) + '回でたおせる。ビームがとどくのは、前の5マスまで</small></div>';
  }
  function renderProg() {
    var tk0 = tabInfo(G.tab).kind;
    gProg.innerHTML = (tk0 === 'weapon' ? weaponCard() : tk0 === 'turret' ? turretCard() : powerCard() + exprCard()) + renderList(G.prog, null, null);
    var total = SIM.projectBlocks(G.st, G.proj);
    if (G.st.arena) { $('gCount').textContent = (G.rounds && G.rounds.length ? '追加コスト' : 'コスト') + arCost(); renderGoals(); }
    else if (G.st.lesson) $('gCount').textContent = 'ブロック' + total + '個';
    else if (G.vs) $('gCount').textContent = G.vs.side === 'all' ? '' : 'ブロック' + G.tabs.reduce(function (c, t) { return c + SIM.countBlocks(G.proj[t.key]); }, 0) + '個';
    else $('gCount').textContent = 'ブロック' + total + '個・めやす' + G.st.target.blocks + '個';
    $('pUndo').disabled = !G.undo.length; $('pRedo').disabled = !G.redo.length;
    if (G.tabs.length > 1) $('gTabs').querySelectorAll('.tab').forEach(function (el) { var k = el.dataset.tab; el.querySelector('small').textContent = SIM.countBlocks(G.proj[k]); });
    var sel = gProg.querySelector('.slot.sel');
    if (sel) sel.scrollIntoView({ block: 'nearest' });
  }
  function renderList(list, pid, br) {
    var h = '';
    for (var i = 0; i <= list.length; i++) {
      var isSel = G.sel.p === pid && (G.sel.b || null) === (br || null) && G.sel.i === i;
      var hint = (pid === null && list.length === 0) ? ' empty-hint" data-hint="' + esc(emptyHint()) : '';
      var mv = G.moving && !MV_IN && !(list[i] && list[i].id === G.moving) && !(list[i - 1] && list[i - 1].id === G.moving) ? ' mv' : '';
      h += '<div class="slot' + (isSel ? ' sel' : '') + mv + hint + '" data-p="' + (pid || '') + '" data-b="' + (br || '') + '" data-i="' + i + '"></div>';
      if (i < list.length) h += nodeHtml(list[i]);
    }
    return h;
  }
  function valOpt(e) {
    if (!e) return 'n:0';
    if (e.k === 'num') return 'n:' + e.v;
    if (e.k === 'sense') return 's:' + e.v;
    if (e.k === 'var') return 'v:' + e.v;
    if (e.k === 'param') return 'p:' + e.v;
    return 'x';
  }
  function parseVal(s) {
    var k = s.slice(0, 1), v = s.slice(2);
    if (k === 'n') return { k: 'num', v: +v };
    if (k === 's') return { k: 'sense', v: v };
    if (k === 'v') return { k: 'var', v: v };
    if (k === 'p') return { k: 'param', v: v };
    return { k: 'num', v: 0 };
  }
  // ことば（変数・センサー・引数）の短い書き方 → 選択肢の値と名前
  function tokOpt(t) {
    if (t[0] === '@') return ['s:' + t.slice(1), VALS[t.slice(1)] || t];
    if (VARS[t]) return ['v:' + t, VARS[t]];
    if (t === 'n' || t === 'm') return ['p:' + t, t];
    return ['s:' + t, VALS[t] || t];
  }
  function toks(kind) {
    var st = G.st, out = (st.toks || []).slice();
    if (kind === 'c' && st.vals) st.vals.forEach(function (v) { if (out.indexOf(v) < 0 && out.indexOf('@' + v) < 0) out.push(v); });
    var t = tabInfo(G.tab);
    if (t && t.kind === 'func') (t.params || []).forEach(function (p) { if (out.indexOf(p) < 0) out.unshift(p); });
    return out;
  }
  // そのタブで使える計算（fops は関数のタブだけで使える）
  function tabOps() {
    var t = tabInfo(G.tab);
    return (t && t.kind === 'func' && G.st.fops) ? G.st.fops : (G.st.ops || []);
  }
  function exprField(id, key, e, r, kind) {
    if (tabOps().length || (G.st.fcalls && G.st.fcalls.length) || (e && (e.k === 'op' || e.k === 'call'))) {
      return '<button class="expr" data-id="' + id + '" data-k="' + key + '">' + esc(exprText(e)) + ' ✎</button>';
    }
    return valSelect(id, key, e, r, toks(kind));
  }
  function valSelect(id, key, e, r, tokens) {
    var cur = valOpt(e), h = '<select data-id="' + id + '" data-k="' + key + '" aria-label="数">', found = false;
    (tokens || []).forEach(function (t) {
      var oo = tokOpt(t), o = oo[0]; if (o === cur) found = true;
      h += '<option value="' + o + '"' + (o === cur ? ' selected' : '') + '>' + esc(oo[1]) + '</option>';
    });
    var hi = r[1];
    if (e && e.k === 'num' && e.v > hi) hi = e.v;
    var lo = r[0];
    if (e && e.k === 'num' && e.v < lo) lo = e.v;
    for (var v = lo; v <= hi; v++) {
      var o2 = 'n:' + v; if (o2 === cur) found = true;
      h += '<option value="' + o2 + '"' + (o2 === cur ? ' selected' : '') + '>' + v + '</option>';
    }
    if (!found) h += '<option value="' + esc(cur) + '" selected>' + esc(exprText(e)) + '</option>';
    return h + '</select>';
  }
  function whereSelect(n) {
    var ws = G.st.wheres || ['front', 'below'];
    if (ws.indexOf(n.where) < 0) ws = ws.concat([n.where]);
    return '<select data-id="' + n.id + '" data-k="where" aria-label="場所">' + ws.map(function (w) {
      return '<option value="' + w + '"' + (n.where === w ? ' selected' : '') + '>' + WHERE[w] + '</option>';
    }).join('') + '</select>';
  }
  function condHtml(n) {
    var st = G.st, k = condKey(n.c), list = st.conds || ['wallF'];
    var h = '<select class="cond" data-id="' + n.id + '" data-k="c" aria-label="条件">';
    var found = false;
    list.forEach(function (c) {
      if (c === 'cmp') { h += '<option value="cmp"' + (k.key === 'cmp' ? ' selected' : '') + '>比べる…</option>'; if (k.key === 'cmp') found = true; return; }
      var L = condL(c);
      [0, 1].forEach(function (neg) {
        var sel = k.key === c && k.neg === neg; if (sel) found = true;
        h += '<option value="' + c + '|' + neg + '"' + (sel ? ' selected' : '') + '>' + esc(L[neg]) + '</option>';
      });
    });
    if (!found) h += '<option selected>' + esc(condText(n.c)) + '</option>';
    h += '</select>';
    if (k.key === 'cmp') {
      var c2 = n.c.k === 'not' ? n.c.a : n.c, r = range(st, 'cmp');
      h += exprField(n.id, 'ca', c2.a, r, 'c') +
        '<select data-id="' + n.id + '" data-k="co" aria-label="比べかた">' + CMPS.map(function (o) { return '<option value="' + o + '"' + (c2.o === o ? ' selected' : '') + '>' + CMPL[o] + '</option>'; }).join('') + '</select>' +
        exprField(n.id, 'cb', c2.b, r, 'c');
    }
    return h;
  }
  function nodeHtml(n) {
    var d = OPDEF[n.op] || { label: n.op, ico: '?' }, tab = tabInfo(G.tab).kind;
    var inner = '<span class="ico">' + d.ico + '</span>';
    if (n.op === 'if') inner += '<span>もし</span>' + condHtml(n) + '<span>なら</span>';
    else if (n.op === 'while') inner += condHtml(n) + '<span>の間 くり返す</span>';
    else if (n.op === 'until') inner += condHtml(n) + '<span>まで待つ</span>';
    else if (n.op === 'energy') inner += '<span>ためる ＋</span>' + exprField(n.id, 'e', n.e, range(G.st, 'energy', tab), 'e');
    else if (n.op === 'set' || n.op === 'add' || n.op === 'sub') {
      var vs = '<select data-id="' + n.id + '" data-k="v" aria-label="変数">' + (G.st.vars || ['apple']).map(function (v) { return '<option value="' + v + '"' + (n.v === v ? ' selected' : '') + '>' + VARS[v] + '</option>'; }).join('') + '</select>';
      var ef = exprField(n.id, 'e', n.e, range(G.st, 'val', tab), 'e');
      inner += n.op === 'set' ? vs + '<span>を</span>' + ef + '<span>にする</span>' : n.op === 'add' ? vs + '<span>に</span>' + ef + '<span>を足す</span>' : vs + '<span>から</span>' + ef + '<span>を引く</span>';
    } else if (n.op === 'call') {
      var fd = funcDef(n.f);
      inner += '<span>' + esc(n.f) + ' を使う</span>';
      (fd && fd.params || []).forEach(function (pn, i) { inner += '<span class="num">' + pn + '=</span>' + exprField(n.id, 'a' + i, (n.args || [])[i], range(G.st, 'arg', tab), 'e'); });
    } else if (n.op === 'say' || n.op === 'write') {
      inner += '<span>' + (n.op === 'say' ? 'とびらに' : 'パネルに') + '</span>' + exprField(n.id, 'e', n.e, range(G.st, 'val', tab), 'e') + '<span>' + (n.op === 'say' ? 'と言う' : 'と書く') + '</span>';
    } else if (n.op === 'wd') {
      inner += '<span>4次元の</span><select data-id="' + n.id + '" data-k="dir" aria-label="向き"><option value="1"' + (n.dir !== -1 ? ' selected' : '') + '>前</option><option value="-1"' + (n.dir === -1 ? ' selected' : '') + '>後ろ</option></select><span>へ進む</span>';
    } else if (n.op === 'ret') inner += exprField(n.id, 'e', n.e, range(G.st, 'val', tab), 'e') + '<span>を答えにしてもどる</span>';
    else if (n.op === 'signal' || n.op === 'waitSig') {
      inner += '<span>合図</span><select data-id="' + n.id + '" data-k="s" aria-label="合図">' + (G.st.signals || ['red']).map(function (v) { return '<option value="' + v + '"' + (n.s === v ? ' selected' : '') + '>' + SIGS[v] + '</option>'; }).join('') + '</select><span>' + (n.op === 'signal' ? 'を出す' : 'まで待つ') + '</span>';
    } else {
      inner += '<span>' + d.label + '</span>';
      if (d.where) inner += whereSelect(n);
      if (d.num) inner += exprField(n.id, 'n', n.n, range(G.st, n.op, tab), 'n') + (n.op === 'fwd' ? '' : '<span class="num">' + d.unit + '</span>');
    }
    var cls = 'blk op-' + n.op + markCls(n.id) + (G.moving === n.id ? ' moving' : '') + (exprTab() && MOVE_OPS[n.op] ? ' nomove' : '');
    if (d.cont) {
      var save0 = MV_IN; if (G.moving === n.id) MV_IN = true;
      var h = '<div class="cont c-' + n.op + (G.moving === n.id ? ' moving' : '') + '"><div class="' + cls + '" data-id="' + n.id + '">' + inner + itbHtml(n.id) + '</div><div class="body">' + renderList(n.body, n.id, 'body') + '</div>';
      if (n.op === 'if' && n.els) h += '<div class="els' + (condMarks[n.id] === 0 ? ' on' : '') + '" data-id="' + n.id + '">ちがうなら</div><div class="body">' + renderList(n.els, n.id, 'els') + '</div>';
      MV_IN = save0;
      return h + '<div class="foot"></div></div>';
    }
    return '<div class="' + cls + '" data-id="' + n.id + '">' + inner + '</div>';
  }
  var MV_IN = false;
  var condMarks = {}, iterMarks = {};
  function itbText(v) { return v[1] ? v[0] + '/' + v[1] + '回目' : v[0] + '回目'; }
  function itbHtml(id) { return iterMarks[id] ? '<span class="itb">' + itbText(iterMarks[id]) + '</span>' : ''; }
  // くり返しが今「何回目」かを、くり返すのブロックに出す
  function setIters(m) {
    gProg.querySelectorAll('.itb').forEach(function (el) { el.remove(); });
    iterMarks = m;
    for (var id in m) {
      var el = gProg.querySelector('.blk[data-id="' + id + '"]');
      if (el) el.insertAdjacentHTML('beforeend', itbHtml(id));
    }
  }
  var marks = {};
  var warnSet = {};
  function markCls(id) {
    var c = marks[id] ? ' ' + marks[id] : '';
    if (condMarks[id] != null) c += condMarks[id] ? ' ctrue' : ' cfalse';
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
  function setMarks(ids, cls) {
    gProg.querySelectorAll('.blk.' + cls).forEach(function (el) { el.classList.remove(cls); });
    for (var k in marks) if (marks[k] === cls) delete marks[k];
    (ids || []).forEach(function (id, i) {
      marks[id] = cls;
      var el = gProg.querySelector('.blk[data-id="' + id + '"]');
      if (el) { el.classList.add(cls); if (i === 0) el.scrollIntoView({ block: 'nearest' }); }
    });
  }
  function setMark(id, cls) { setMarks(id ? [id] : [], cls); }
  function clearMarks() { marks = {}; warnSet = {}; setConds({}); setIters({}); gProg.querySelectorAll('.blk.run,.blk.err,.blk.pick1,.blk.inrange,.blk.warn').forEach(function (el) { el.classList.remove('run', 'err', 'pick1', 'inrange', 'warn', 'warn1'); }); }
  // そのターンの前に調べた条件を ✓（合った）✗（合わなかった）で光らせる
  function setConds(m) {
    gProg.querySelectorAll('.ctrue,.cfalse,.els.on').forEach(function (el) { el.classList.remove('ctrue', 'cfalse', 'on'); });
    condMarks = m;
    for (var id in m) {
      var el = gProg.querySelector('.blk[data-id="' + id + '"]'); if (el) el.classList.add(m[id] ? 'ctrue' : 'cfalse');
      if (!m[id]) { var e2 = gProg.querySelector('.els[data-id="' + id + '"]'); if (e2) e2.classList.add('on'); }
    }
  }
  // 光っているブロック（動いた命令と、調べた条件）がなるべく全部見えるようにスクロールする
  function showMarked() {
    var els = gProg.querySelectorAll('.blk.run,.blk.ctrue,.blk.cfalse');
    if (!els.length) return;
    var r = gProg.getBoundingClientRect(), top = 1e9, bot = -1e9, runEl = gProg.querySelector('.blk.run');
    els.forEach(function (el) { var q = el.getBoundingClientRect(); top = Math.min(top, q.top); bot = Math.max(bot, q.bottom); });
    if (top >= r.top && bot <= r.bottom) return;
    if (bot - top <= r.height - 16) gProg.scrollTop += (top - r.top) - Math.max(8, (r.height - (bot - top)) / 2);
    else if (runEl) { var q = runEl.getBoundingClientRect(); gProg.scrollTop += q.bottom - r.bottom + 10; } // 条件はふつう命令より上にあるので、動いた命令を下のはしに
  }
  function recConds(rec) {
    var m = {};
    rec.acts.concat(rec.tacts || []).forEach(function (a) { [a.conds, a.wconds, a.tail].forEach(function (o) { if (o) for (var k in o) m[k] = o[k]; }); });
    return m;
  }

  /* ---------- ノードの検索と編集 ---------- */
  function listOf(pid, br) {
    if (!pid) return G.prog;
    var f = find(pid); if (!f) return G.prog;
    return br === 'els' ? (f.node.els || (f.node.els = [])) : f.node.body;
  }
  function find(id, list, pid, br) {
    list = list || G.prog; pid = pid || null; br = br || null;
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.id === id) return { node: n, list: list, index: i, pid: pid, br: br };
      if (n.body) { var r = find(id, n.body, n.id, 'body'); if (r) return r; }
      if (n.els) { var r2 = find(id, n.els, n.id, 'els'); if (r2) return r2; }
    }
    return null;
  }
  function commit(fn, sound) {
    var before = G.cur;
    fn();
    var after = projSpecStr();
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
    if (!G.st.custom && !G.vs && !G.st.lesson) { var ss = sst(skey(G.st)); ss.last = SIM.projectSpec(G.proj); writeSave(); }
    renderProg();
  }
  function restoreSpec(specStr) {
    var o = JSON.parse(specStr);
    G.proj = SIM.normProject(G.st, o.p);
    G.tab = o.t && G.proj[o.t] ? o.t : G.tabs[0].key;
    G.prog = G.proj[G.tab];
    G.cur = specStr;
    G.sel = { p: null, b: null, i: G.prog.length };
    renderTabs(); renderPalette();
    afterEdit();
  }
  function firstCond() {
    var c = (G.st.conds || ['wallF'])[0];
    if (c === 'cmp') return { k: 'cmp', o: '=', a: { k: 'sense', v: (G.st.vals || ['hp'])[0] }, b: { k: 'num', v: range(G.st, 'cmp')[0] } };
    var p = c.split(':');
    return p[1] ? { k: 'sense', v: p[0], arg: p[1] } : { k: 'sense', v: p[0] };
  }
  function newNode(op) {
    var tab = tabInfo(G.tab).kind;
    var n = { id: SIM.newId(), op: op === 'ifelse' ? 'if' : op };
    if (op === 'fwd' || op === 'wait') n.n = { k: 'num', v: 1 };
    if (op === 'rep') { n.n = { k: 'num', v: Math.max(2, range(G.st, 'rep', tab)[0]) }; n.body = []; }
    if (op === 'place' || op === 'dig') n.where = 'front';
    if (op === 'energy') { n.o = '+'; n.e = { k: 'num', v: range(G.st, 'energy', tab)[1] }; }
    if (op === 'if' || op === 'ifelse') { n.c = firstCond(); n.body = []; n.els = op === 'ifelse' ? [] : null; }
    if (op === 'while') { n.c = firstCond(); n.body = []; }
    if (op === 'until') n.c = firstCond();
    if (op === 'set' || op === 'add' || op === 'sub') { n.v = (G.st.vars || ['apple'])[0]; n.e = { k: 'num', v: op === 'set' ? 0 : 1 }; }
    if (op.indexOf('call:') === 0) { n.op = 'call'; n.f = op.slice(5); n.args = ((funcDef(n.f) || {}).params || []).map(function () { return { k: 'num', v: 1 }; }); }
    if (op === 'ret' || op === 'say' || op === 'write') n.e = { k: 'num', v: op === 'say' ? 1 : 0 };
    if (op === 'wd') n.dir = 1;
    if (op === 'signal' || op === 'waitSig') n.s = (G.st.signals || ['red'])[0];
    return n;
  }
  function insertOp(op) {
    if (G.running) return;
    var n = newNode(op);
    commit(function () {
      var list = listOf(G.sel.p, G.sel.b), i = Math.min(G.sel.i, list.length);
      list.splice(i, 0, n);
      if (n.body) G.sel = { p: n.id, b: 'body', i: 0 };
      else G.sel = { p: G.sel.p, b: G.sel.b, i: i + 1 };
    }, 'add');
    renderTabs();
  }

  /* ---------- タップ操作 ---------- */
  $('gPalette').addEventListener('click', function (e) {
    if (Date.now() - DND_T < 400) return;
    var b = e.target.closest('[data-op]'); if (!b) return;
    if (G.range) { exitRange(); }
    if (G.moving) exitMove(true);
    insertOp(b.dataset.op);
  });
  gProg.addEventListener('click', function (e) {
    if (G.running) return;
    if (Date.now() - DND_T < 400) return;
    if (G.moving) {
      if (e.target.closest('select,.expr')) return;
      var sl = e.target.closest('.slot.mv');
      if (sl) { var mid = G.moving; G.moving = null; hideBubble(); moveNode(mid, sl.dataset.p || null, sl.dataset.b || null, +sl.dataset.i); return; }
      if (e.target.closest('.blk.moving')) { exitMove(); return; }
      toast('動かす先の「ここへ」をタップしてね'); return;
    }
    if (e.target.closest('select')) return;
    var ex = e.target.closest('.expr');
    if (ex) { openExpr(ex.dataset.id, ex.dataset.k); return; }
    var slot = e.target.closest('.slot');
    if (slot) {
      G.sel = { p: slot.dataset.p || null, b: slot.dataset.b || null, i: +slot.dataset.i };
      AUDIO.sfx('select'); renderProg(); return;
    }
    var els = e.target.closest('.els[data-id]');
    if (els) { openBlockMenu(els.dataset.id); return; }
    var blk = e.target.closest('.blk[data-id]');
    if (!blk) return;
    if (G.range) { rangePick(blk.dataset.id); return; }
    openBlockMenu(blk.dataset.id);
  });
  gProg.addEventListener('change', function (e) {
    var s = e.target.closest('select'); if (!s) return;
    var f = find(s.dataset.id); if (!f) return;
    var k = s.dataset.k, v = s.value, n = f.node;
    commit(function () {
      if (k === 'where') n.where = v;
      else if (k === 'v' || k === 's') n[k] = v;
      else if (k === 'dir') n.dir = +v;
      else if (/^a\d$/.test(k)) { n.args = n.args || []; n.args[+k.slice(1)] = parseVal(v); }
      else if (k === 'n' || k === 'e') n[k] = parseVal(v);
      else if (k === 'c') {
        if (v === 'cmp') n.c = { k: 'cmp', o: '=', a: { k: 'sense', v: (G.st.vals || ['hp'])[0] }, b: { k: 'num', v: range(G.st, 'cmp')[0] } };
        else {
          var p = v.split('|'), kk = p[0].split(':');
          var sns = kk[1] ? { k: 'sense', v: kk[0], arg: kk[1] } : { k: 'sense', v: kk[0] };
          n.c = p[1] === '1' ? { k: 'not', a: sns } : sns;
        }
      } else if (k === 'ca' || k === 'cb' || k === 'co') {
        var c = n.c.k === 'not' ? n.c.a : n.c;
        if (k === 'co') c.o = v; else c[k === 'ca' ? 'a' : 'b'] = parseVal(v);
      }
    }, 'select');
  });

  /* ---------- ブロックを動かす ---------- */
  function moveNode(id, p, b, i) {
    commit(function () {
      var g = find(id); if (!g) return;
      if (p && (p === id || find(p, [g.node]))) return; // 自分の中には入れない
      var dst = listOf(p, b), node = g.node;
      g.list.splice(g.index, 1);
      if (dst === g.list && g.index < i) i--;
      i = Math.max(0, Math.min(i, dst.length));
      dst.splice(i, 0, node);
      G.sel = { p: p, b: b, i: i + 1 };
    }, 'select');
  }
  function startMove(id) {
    if (G.running) return;
    G.moving = id; AUDIO.sfx('select');
    renderProg();
    showBubble('動かす先の<b>「ここへ」</b>をタップしてね。', 'info', [{ t: 'やめる', act: 'moveOff' }]);
  }
  function exitMove(quiet) {
    if (!G.moving) return;
    G.moving = null; hideBubble();
    if (!quiet) renderProg();
  }

  /* ドラッグ：プログラムのブロックは横に動かすか長おし、パレットのブロックは上に引き出すか長おし（マウスはすぐ） */
  var DR = null, DND_T = 0, TOUCH_T = 0;
  function dndStart(kind, target, x, y, dev) {
    if (G.running || G.range || G.moving || DR) return;
    if (target.closest('select,option,.expr')) return;
    var el, src;
    if (kind === 'prog') {
      src = target.closest('.blk[data-id], .els[data-id]'); if (!src || !gProg.contains(src)) return;
      var cont = src.parentElement;
      el = cont && cont.classList.contains('cont') ? cont : src;
      if (src.classList.contains('els')) src = cont.firstElementChild;
    } else {
      src = target.closest('[data-op]'); if (!src) return;
      el = src;
    }
    DR = { kind: kind, src: src, el: el, id: src.dataset.id, op: src.dataset.op, x0: x, y0: y, x: x, y: y, dev: dev, on: false, slot: null, trash: false, vy: 0 };
    if (dev === 'touch') DR.timer = setTimeout(function () { if (DR && !DR.on) dndBegin(); }, 320);
  }
  function dndMove(x, y) {
    if (!DR) return false;
    DR.x = x; DR.y = y;
    if (!DR.on) {
      var dx = x - DR.x0, dy = y - DR.y0, ax = Math.abs(dx), ay = Math.abs(dy);
      if (DR.dev === 'mouse') { if (ax + ay > 6) dndBegin(); else return false; }
      else if (DR.kind === 'prog' && ax > 10 && ax > ay * 1.2) dndBegin();
      else if (DR.kind === 'pal' && dy < -10 && ay > ax * 1.2) dndBegin();
      else if (ax > 10 || ay > 10) { dndCancel(); return false; }
      else return false;
    }
    dndPlace();
    return true;
  }
  function dndBegin() {
    clearTimeout(DR.timer);
    DR.on = true;
    var r = DR.src.getBoundingClientRect();
    var g = DR.src.cloneNode(true);
    g.id = 'dndGhost'; g.removeAttribute('data-id'); g.removeAttribute('data-op');
    g.classList.remove('run', 'err', 'warn', 'warn1', 'pick1', 'inrange', 'new');
    g.classList.add('blk');
    g.querySelectorAll('select').forEach(function (sel) { sel.disabled = true; });
    var nb = g.querySelector('.newb'); if (nb) nb.remove();
    if (DR.kind === 'prog' && DR.el !== DR.src) {
      var f = find(DR.id), c = f ? SIM.countBlocks((f.node.body || []).concat(f.node.els || [])) : 0;
      if (c) g.insertAdjacentHTML('beforeend', '<span class="gcnt">中の' + c + '個もいっしょ</span>');
    }
    g.style.width = Math.min(r.width, gProg.clientWidth - 20) + 'px';
    DR.ox = Math.min(DR.x0 - r.left, 60); DR.oy = DR.x0 != null ? DR.y0 - r.top : 20;
    document.body.appendChild(g);
    DR.ghost = g;
    DR.el.classList.add('dragging');
    gProg.classList.add('dnd');
    if (DR.kind === 'prog') $('gPalette').classList.add('trash');
    AUDIO.sfx('select');
    try { if (DR.dev === 'touch' && navigator.vibrate) navigator.vibrate(15); } catch (e) {}
    dndPlace();
    DR.raf = requestAnimationFrame(dndTick);
  }
  function dndTick() {
    if (!DR || !DR.on) return;
    if (DR.vy) { gProg.scrollTop += DR.vy; dndPlace(true); }
    DR.raf = requestAnimationFrame(dndTick);
  }
  function dndPlace(noScroll) {
    var x = DR.x, y = DR.y;
    DR.ghost.style.transform = 'translate(' + (x - DR.ox) + 'px,' + (y - DR.oy) + 'px)';
    var pr = $('gPalette').getBoundingClientRect(), r = gProg.getBoundingClientRect();
    var trash = DR.kind === 'prog' && y >= pr.top;
    if (trash !== DR.trash) { DR.trash = trash; $('gPalette').classList.toggle('hot', trash); }
    if (!noScroll) DR.vy = y < r.top + 40 && y > r.top - 60 ? -Math.ceil((r.top + 40 - y) / 6) : (y > r.bottom - 40 && y < r.bottom + 10 && !trash ? Math.ceil((y - r.bottom + 40) / 6) : 0);
    var best = null;
    if (!trash && x >= r.left && x <= r.right && y >= r.top - 60 && y <= r.bottom + 10) {
      var bs = 1e9, ty = Math.min(Math.max(y, r.top), r.bottom);
      gProg.querySelectorAll('.slot').forEach(function (sl) {
        if (DR.el.contains(sl)) return;
        var q = sl.getBoundingClientRect(); if (q.bottom < r.top - 4 || q.top > r.bottom + 4) return;
        var sc = Math.abs(q.top + q.height / 2 - ty) + Math.max(0, q.left - x) * 0.5;
        if (sc < bs) { bs = sc; best = sl; }
      });
    }
    if (best !== DR.slot) {
      if (DR.slot) DR.slot.classList.remove('drop');
      DR.slot = best;
      if (best) best.classList.add('drop');
    }
  }
  function dndEnd() {
    if (!DR) return false;
    clearTimeout(DR.timer);
    if (!DR.on) { DR = null; return false; }
    var d = DR; dndClean();
    DND_T = Date.now();
    if (d.kind === 'prog' && d.trash) {
      commit(function () { var g = find(d.id); if (!g) return; g.list.splice(g.index, 1); G.sel = { p: g.pid, b: g.br, i: g.index }; }, 'del');
      renderTabs();
    } else if (d.slot) {
      var p = d.slot.dataset.p || null, b = d.slot.dataset.b || null, i = +d.slot.dataset.i;
      if (d.kind === 'prog') moveNode(d.id, p, b, i);
      else { G.sel = { p: p, b: b, i: i }; insertOp(d.op); }
    } else AUDIO.sfx('tap');
    return true;
  }
  function dndClean() {
    if (!DR) return;
    clearTimeout(DR.timer); cancelAnimationFrame(DR.raf);
    if (DR.ghost) DR.ghost.remove();
    if (DR.el) DR.el.classList.remove('dragging');
    if (DR.slot) DR.slot.classList.remove('drop');
    gProg.classList.remove('dnd');
    $('gPalette').classList.remove('trash', 'hot');
    DR = null;
  }
  function dndCancel() { if (DR && DR.on) DND_T = Date.now(); dndClean(); }
  [[gProg, 'prog'], [$('gPalette'), 'pal']].forEach(function (pair) {
    pair[0].addEventListener('touchstart', function (e) {
      TOUCH_T = Date.now();
      if (e.touches.length !== 1) { dndCancel(); return; }
      var t = e.touches[0]; dndStart(pair[1], e.target, t.clientX, t.clientY, 'touch');
    }, { passive: true });
    pair[0].addEventListener('mousedown', function (e) {
      if (e.button !== 0 || Date.now() - TOUCH_T < 800) return;
      dndStart(pair[1], e.target, e.clientX, e.clientY, 'mouse');
    });
    pair[0].addEventListener('contextmenu', function (e) { if (DR) e.preventDefault(); });
  });
  document.addEventListener('touchmove', function (e) {
    if (!DR) return;
    var t = e.touches[0];
    if (dndMove(t.clientX, t.clientY) && e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchend', function (e) { if (DR && dndEnd() && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchcancel', dndCancel);
  document.addEventListener('mousemove', function (e) { if (DR && DR.dev === 'mouse') { if (dndMove(e.clientX, e.clientY)) e.preventDefault(); } });
  document.addEventListener('mouseup', function () { if (DR && DR.dev === 'mouse') dndEnd(); });

  /* ---------- 式を作る ---------- */
  function getField(n, k) {
    if (k === 'ca' || k === 'cb') { var c = n.c.k === 'not' ? n.c.a : n.c; return c[k === 'ca' ? 'a' : 'b']; }
    if (/^a\d$/.test(k)) return (n.args || [])[+k.slice(1)];
    return n[k];
  }
  function setField(n, k, v) {
    if (k === 'ca' || k === 'cb') { var c = n.c.k === 'not' ? n.c.a : n.c; c[k === 'ca' ? 'a' : 'b'] = v; return; }
    if (/^a\d$/.test(k)) { n.args = n.args || []; n.args[+k.slice(1)] = v; return; }
    n[k] = v;
  }
  function exAt(e, path) {
    if (!path) return e;
    var parts = path.split('.'), cur = e;
    parts.forEach(function (p) { cur = /^\d+$/.test(p) ? cur.args[+p] : cur[p]; });
    return cur;
  }
  function exSet(root, path, v) {
    if (!path) return v;
    var parts = path.split('.'), last = parts.pop(), cur = exAt(root, parts.join('.'));
    if (/^\d+$/.test(last)) cur.args[+last] = v; else cur[last] = v;
    return root;
  }
  function exHtml(e, path, sel) {
    var on = path === sel ? ' on' : '';
    if (e.k === 'op') return '<span class="exop' + on + '" data-path="' + path + '">( ' + exHtml(e.a, (path ? path + '.' : '') + 'a', sel) + ' <b data-path="' + path + '">' + OPL[e.o] + '</b> ' + exHtml(e.b, (path ? path + '.' : '') + 'b', sel) + ' )</span>';
    if (e.k === 'call') return '<span class="exop' + on + '" data-path="' + path + '"><b data-path="' + path + '">' + esc(e.f) + '(</b> ' + (e.args || []).map(function (a, i) { return exHtml(a, (path ? path + '.' : '') + i, sel); }).join(' , ') + ' <b data-path="' + path + '">)</b></span>';
    return '<span class="exat' + on + '" data-path="' + path + '">' + esc(exprText(e)) + '</span>';
  }
  function openExpr(id, key) {
    var f = find(id); if (!f) return;
    var n = f.node, tab = tabInfo(G.tab).kind;
    var draft = JSON.parse(JSON.stringify(getField(n, key) || { k: 'num', v: 0 })), sel = '';
    var kind = key === 'ca' || key === 'cb' ? 'c' : key === 'n' ? 'n' : 'e';
    var r = kind === 'c' ? range(G.st, 'cmp') : key === 'n' ? range(G.st, n.op, tab) : key === 'e' && n.op === 'energy' ? range(G.st, 'energy', tab) : range(G.st, 'val', tab);
    var rr = [Math.min(0, r[0]), Math.max(r[1], 12)];
    function body() {
      var cur = exAt(draft, sel);
      var h = '<h3>✎ 数を作る</h3><div class="exview">' + exHtml(draft, '', sel) + '</div><p class="small">黄色のところを、下のボタンでかえるよ。（ほかのところはタップで選ぶ）</p>';
      h += '<div class="exgrid">';
      for (var v = rr[0]; v <= rr[1]; v++) h += '<button class="btn" data-act="exNum" data-v="' + v + '">' + v + '</button>';
      h += '</div><div class="exrow">';
      toks(kind).forEach(function (t) { var oo = tokOpt(t); h += '<button class="btn" data-act="exTok" data-v="' + oo[0] + '">' + esc(oo[1]) + '</button>'; });
      (G.st.fcalls || []).forEach(function (fn) { h += '<button class="btn" data-act="exCall" data-v="' + fn + '">📦' + fn + '( )の答え</button>'; });
      h += '</div><div class="exrow">';
      tabOps().forEach(function (o) { h += '<button class="btn op" data-act="exOp" data-v="' + o + '">' + OPL[o] + '</button>'; });
      if (cur.k === 'op' || cur.k === 'call') h += '<button class="btn" data-act="exUn">計算をはずす</button>';
      h += '</div><div class="mrow"><button class="btn primary" data-act="exOk">OK</button><button class="btn ghost" data-act="close">やめる</button></div>';
      return h;
    }
    function redraw() { $('mbox').innerHTML = body(); }
    modalActs.exNum = function (b) { draft = exSet(draft, sel, { k: 'num', v: +b.dataset.v }); redraw(); };
    modalActs.exTok = function (b) { draft = exSet(draft, sel, parseVal(b.dataset.v)); redraw(); };
    modalActs.exCall = function (b) {
      var fd = funcDef(b.dataset.v) || { params: [] };
      draft = exSet(draft, sel, { k: 'call', f: b.dataset.v, args: (fd.params || []).map(function () { return { k: 'num', v: 1 }; }) });
      if ((fd.params || []).length) sel = (sel ? sel + '.' : '') + '0';
      redraw();
    };
    modalActs.exOp = function (b) {
      var cur = exAt(draft, sel);
      draft = exSet(draft, sel, { k: 'op', o: b.dataset.v, a: cur, b: { k: 'num', v: b.dataset.v === '×' || b.dataset.v === '÷' || b.dataset.v === '%' ? 2 : 1 } });
      sel = (sel ? sel + '.' : '') + 'b';
      redraw();
    };
    modalActs.exUn = function () {
      var cur = exAt(draft, sel);
      draft = exSet(draft, sel, cur.k === 'op' ? cur.a : (cur.args && cur.args[0]) || { k: 'num', v: 0 });
      redraw();
    };
    modalActs.exOk = function () { closeModal(); commit(function () { var g = find(id); setField(g.node, key, draft); }, 'select'); };
    modalActs.close = closeModal;
    modal(body());
    $('mbox').onclick = function (ev) {
      var pth = ev.target.closest('[data-path]');
      if (pth && !ev.target.closest('[data-act]')) { sel = pth.dataset.path; AUDIO.sfx('select'); redraw(); }
    };
  }

  function canWrap() {
    var pal = paletteFor(tabInfo(G.tab)), out = [];
    if (pal.indexOf('rep') >= 0) out.push(['rep', '🔁 くり返すで囲む']);
    if (pal.indexOf('if') >= 0) out.push(['if', '❓ もしで囲む']);
    if (pal.indexOf('while') >= 0) out.push(['while', '🔄 〜の間で囲む']);
    return out;
  }
  function openBlockMenu(id) {
    var f = find(id); if (!f) return;
    var n = f.node;
    var h = '<h3>' + (OPDEF[n.op] ? OPDEF[n.op].ico : '') + ' ' + esc(nodeText(n)) + '</h3><div class="mlist">';
    h += '<button class="btn primary" data-act="bMove">✋ 動かす（行き先をえらぶ）</button>';
    h += '<div class="mrow" style="margin:0"><button class="btn" data-act="bUp">▲ 上へ</button><button class="btn" data-act="bDown">▼ 下へ</button></div>';
    canWrap().forEach(function (w) { h += '<button class="btn" data-act="bWrap" data-w="' + w[0] + '">' + w[1] + '</button>'; });
    if (f.pid) h += '<button class="btn" data-act="bOut">↖ 外に出す</button>';
    if (n.body) h += '<button class="btn" data-act="bUnwrap">📤 中身だけ残して、このブロックを消す</button>';
    if (n.op === 'if') h += '<button class="btn" data-act="bElse">' + (n.els ? '✂ 「ちがうなら」を外す' : '➕ 「ちがうなら」を付ける') + '</button>';
    h += '<button class="btn" data-act="bCopy">⧉ コピーして下に入れる</button>';
    h += '<button class="btn" data-act="bAfter">▶ このブロックの後ろに入れる</button>';
    h += '<button class="btn red" data-act="bDel">🗑 消す</button>';
    h += '<button class="btn ghost" data-act="close">とじる</button></div>';
    modalActs.bMove = function () { closeModal(); startMove(id); };
    modalActs.bDel = function () { closeModal(); commit(function () { var g = find(id); g.list.splice(g.index, 1); G.sel = { p: g.pid, b: g.br, i: g.index }; }, 'del'); renderTabs(); };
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
    modalActs.bWrap = function (b) { closeModal(); wrapRange(id, id, b.dataset.w); };
    modalActs.bOut = function () {
      closeModal(); commit(function () {
        var g = find(id), p = find(g.pid);
        g.list.splice(g.index, 1); p.list.splice(p.index + 1, 0, g.node);
        G.sel = { p: p.pid, b: p.br, i: p.index + 2 };
      }, 'select');
    };
    modalActs.bUnwrap = function () {
      closeModal(); commit(function () {
        var g = find(id); var body = g.node.body.concat(g.node.els || []);
        Array.prototype.splice.apply(g.list, [g.index, 1].concat(body));
        G.sel = { p: g.pid, b: g.br, i: g.index + body.length };
      }, 'del');
    };
    modalActs.bElse = function () {
      closeModal(); commit(function () {
        var g = find(id);
        if (g.node.els) { g.node.body = g.node.body.concat(g.node.els); g.node.els = null; }
        else { g.node.els = []; G.sel = { p: id, b: 'els', i: 0 }; }
      }, 'add');
    };
    modalActs.bCopy = function () {
      closeModal(); commit(function () {
        var g = find(id); var c = SIM.clone([g.node])[0];
        g.list.splice(g.index + 1, 0, c); G.sel = { p: g.pid, b: g.br, i: g.index + 2 };
      }, 'add');
      renderTabs();
    };
    modalActs.bAfter = function () { closeModal(); var g = find(id); G.sel = { p: g.pid, b: g.br, i: g.index + 1 }; renderProg(); };
    modalActs.close = closeModal;
    modal(h);
  }
  function wrapRange(aId, bId, op) {
    commit(function () {
      var a = find(aId), b = find(bId);
      if (!a || !b || a.list !== b.list) return;
      var i0 = Math.min(a.index, b.index), i1 = Math.max(a.index, b.index);
      var items = a.list.splice(i0, i1 - i0 + 1);
      var r = newNode(op || 'rep'); r.body = items;
      a.list.splice(i0, 0, r);
      G.sel = { p: a.pid, b: a.br, i: i0 + 1 };
    }, 'add');
    renderTabs();
  }

  /* まとめて選ぶ */
  $('pRange').addEventListener('click', function () {
    if (G.running) return;
    if (G.range) { exitRange(); return; }
    if (G.moving) exitMove();
    G.range = true; G.ra = null;
    $('pRange').classList.add('on');
    AUDIO.sfx('select');
    showBubble('まとめたいブロックの<b>最初</b>と<b>さいご</b>をタップしてね。', 'info', [{ t: 'やめる', act: 'rangeOff' }]);
  });
  function exitRange() { G.range = false; G.ra = null; $('pRange').classList.remove('on'); clearMarks(); hideBubble(); }
  function rangePick(id) {
    AUDIO.sfx('select');
    if (!G.ra) { G.ra = id; marks[id] = 'pick1'; renderProg(); return; }
    var a = find(G.ra), b = find(id);
    if (a.list !== b.list) { toast('同じ並びの中で選んでね'); return; }
    var i0 = Math.min(a.index, b.index), i1 = Math.max(a.index, b.index);
    marks = {};
    for (var i = i0; i <= i1; i++) marks[a.list[i].id] = 'inrange';
    renderProg();
    var aid = a.list[i0].id, bid = a.list[i1].id, cnt = i1 - i0 + 1;
    var h = '<h3>' + cnt + 'このブロックを選んだよ</h3><div class="mlist">';
    canWrap().forEach(function (w) { h += '<button class="btn green" data-act="rWrap" data-w="' + w[0] + '">' + w[1] + '</button>'; });
    h += '<button class="btn red" data-act="rDel">🗑 まとめて消す</button><button class="btn ghost" data-act="rOff">やめる</button></div>';
    modalActs.rWrap = function (bb) { closeModal(); exitRange(); wrapRange(aid, bid, bb.dataset.w); };
    modalActs.rDel = function () {
      closeModal(); exitRange();
      commit(function () { var g = find(aid); g.list.splice(g.index, cnt); G.sel = { p: g.pid, b: g.br, i: g.index }; }, 'del');
      renderTabs();
    };
    modalActs.rOff = function () { closeModal(); exitRange(); renderProg(); };
    modal(h);
  }

  $('pUndo').addEventListener('click', function () {
    if (G.running || !G.undo.length) return;
    if (G.moving) exitMove(true);
    G.redo.push(G.cur); restoreSpec(G.undo.pop()); AUDIO.sfx('del');
  });
  $('pRedo').addEventListener('click', function () {
    if (G.running || !G.redo.length) return;
    if (G.moving) exitMove(true);
    G.undo.push(G.cur); restoreSpec(G.redo.pop()); AUDIO.sfx('add');
  });

  /* ---------- 吹き出し ---------- */
  var bubbleActs = {
    close: hideBubble,
    rangeOff: exitRange,
    moveOff: function () { exitMove(); },
    introOk: function () { hideBubble(); if (G.st.lesson) guideStart(GUIDE[G.st.id]); else coachFor(G.st); },
    arRule: function () { hideBubble(); openArenaHelp(false); coachFor(G.st); },
    watchOff: function () { if (G.mode === 'watch' && !G.busy) endWatch(false); },
    qGo: function () { hideBubble(); playNext(); },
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
    $('bRun').innerHTML = on && !G.step ? '■ 止める' : G.vs ? (G.vs.phase === 'ready' ? '▶ スタート' : '✅ できた！') : '▶ 実行';
    $('bRun').className = 'btn ' + (on && !G.step ? 'red' : 'green');
    gView.classList.toggle('big', on && !G.step); // 1ターンずつのときは、プログラムが見えるように大きくしない
  }
  function startRun(stepMode, opt) {
    VIEW.clearTap();
    opt = opt || {};
    if (!SIM.projectBlocks(G.st, G.proj) && !(G.st.arena && (G.st.waves || G.rounds.length)) && !G.vs) { AUDIO.sfx('nope'); toast('下のブロックをタップして、プログラムを作ろう'); return false; }
    if (G.range) exitRange();
    if (G.moving) exitMove(true);
    dndCancel();
    clearMarks(); hideBubble();
    var all = G.vs ? (function () { var o = SIM.run(G.st, G.proj, G.vs.layout); return { outs: [o], result: o.result }; })() : SIM.runAll(G.st, G.proj, G.st.arena ? G.rounds : null);
    var p0 = Math.min(opt.pat || 0, all.outs.length - 1);
    G.outs = all.outs; G.result = all.result; G.pat = p0; G.beams = []; G.manualTab = false; updateBeams();
    G.records = G.outs[p0].records; G.idx = 0;
    if (G.st.arena && G.rounds.length) { var rn = G.rounds.length; G.records = G.records.filter(function (rc) { return rc.round === rn; }); }
    G.step = stepMode; G.stopReq = false; G.busy = false;
    G.onePat = !!opt.one; G.ff = 0;
    if (opt.ffTurn != null) G.records.forEach(function (rc) { if (rc.turn <= opt.ffTurn) G.ff++; });
    if (G.dirty || (G.st.tests && !G.vs && G.viewPat !== p0)) { G.viewPat = p0; resetWorld(); }
    if (G.mode !== 'watch' && !G.st.custom && !G.st.lesson && !G.vs) { var ssr = sst(G.st.id); if (ssr.pz && !ssr.pzRun) { ssr.pzRun = 1; writeSave(); } }
    G.dirty = true;
    G.tok = ++TOK;
    G.runs++;
    if (!save.seen.ran) { save.seen.ran = 1; writeSave(); $('bRun').classList.remove('pulse'); }
    setRunUI(true);
    AUDIO.sfx('run');
    return true;
  }
  var TOK = 0;
  var KIND_SFX = { move: 'step', jump: 'jump', turn: 'turn', pick: 'pick', drop: 'drop', place: 'place', dig: 'dig', wait: 'tap', fallVoid: 'fall', attack: 'beam', say: 'select', swap: 'pick', write: 'place', wd: 'unlock' };
  function playNext() {
    if (G.busy) return;
    if (G.mode === 'watch' && G.quiz && G.quiz[G.idx] && !G.quiz[G.idx].done) { askQuiz(G.idx); return; }
    if (G.idx >= G.records.length) { patternDone(); return; }
    var fast = G.ff && G.idx < G.ff; // 「○ターン目まで進める」のあいだは、音なしで速く
    var rec = G.records[G.idx++];
    G.busy = true;
    if (G.vs && rec.score) G.vs.cur = rec.score;
    // ひとりだけ動いたときは、そのロボットのタブを見せる（いま見ているタブ（関数など）にその命令や条件があるとき、自分でタブを選んだときはそのまま）
    var cm = recConds(rec);
    if (rec.acts.length === 1 && rec.acts[0].tab !== G.tab && !(G.st.mode === 'sim') && !G.manualTab) {
      var here = find(rec.acts[0].nodeId) || Object.keys(cm).some(function (k) { return find(k); });
      if (!here) switchTab(rec.acts[0].tab, true);
    }
    if (rec.acts.length) VIEW.setFocus(rec.acts[0].rid);
    setMarks(rec.acts.concat(rec.tacts || []).map(function (a) { return a.nodeId; }), 'run');
    setConds(cm);
    var im = {}; rec.acts.concat(rec.tacts || []).reverse().forEach(function (a) { if (a.iters) for (var k in a.iters) im[k] = a.iters[k]; });
    setIters(im);
    showMarked();
    if (!save.seen.cond && Object.keys(cm).length) { save.seen.cond = 1; writeSave(); toast('「もし」などの条件は、合ったら ✓、合わなかったら ✗ で光るよ', 3200); }
    var snd = null, delay = 0;
    if (fast) AUDIO.mute(true);
    rec.acts.forEach(function (a) {
      if (a.kind === 'attack') { G.beams.push(beamResult(a)); updateBeams(); }
      if (a.warn) { addWarn(a.nodeId); snd = snd || 'nope'; }
      else if (a.fail && a.kind !== 'fallVoid') snd = a.kind === 'move' || a.kind === 'jump' ? 'land' : 'nope';
      else snd = snd || KIND_SFX[a.kind] || 'tap';
      if (a.fall > 0) setTimeout(function () { AUDIO.sfx('land'); }, 360 / save.speed);
      a.events.forEach(function (e) {
        if (e.type === 'switch') setTimeout(function () { AUDIO.sfx('sw'); }, 220 / save.speed);
        if (e.type === 'doorOpen' || (e.type === 'write' && e.ok)) setTimeout(function () { AUDIO.sfx('sw'); }, 250 / save.speed);
        if (e.type === 'say' && e.ans !== 0) setTimeout(function () { AUDIO.sfx('nope'); }, 250 / save.speed);
        if (e.type === 'beam') { delay = 120 / save.speed; var s2 = e.killed ? 'kill' : (e.bounce || e.blocked) ? 'bounce' : e.dmg ? 'hit' : null; if (s2) setTimeout(function () { AUDIO.sfx(s2); }, delay); }
      });
    });
    if (snd) AUDIO.sfx(snd);
    if (rec.ev.some(function (e) { return e.type === 'magma'; })) setTimeout(function () { AUDIO.sfx('magma'); }, 100 / save.speed);
    if (rec.en.some(function (e) { return e.events.some(function (x) { return x.type === 'die'; }); })) setTimeout(function () { AUDIO.sfx('kill'); }, 300 / save.speed);
    if (!rec.acts.length && rec.en.some(function (e) { return e.kind !== 'stay'; })) AUDIO.sfx('tap');
    var myTok = G.tok;
    VIEW.play(rec, fast ? 60 : save.speed).then(null, function (err) { try { console.error(err); } catch (e) {} }).then(function () {
      if (fast) AUDIO.mute(false);
      if (myTok !== G.tok) return;
      G.busy = false;
      var p = VIEW.getRobotPos();
      renderInfo(p.y, G.st.inventory ? lastInv(G.idx) : 0, rec.turn);
      if (fast && G.idx >= G.ff) {
        G.ff = 0; G.step = true; setRunUI(true);
        showBubble('<b>' + rec.turn + 'ターン目まで進めたよ。</b><br>次にロボットがどう動くか<b>予想</b>してから、「1ターン」をおそう。', 'info', [{ t: 'OK', act: 'close' }]);
        return;
      }
      if (G.idx >= G.records.length) { patternDone(); return; }
      if (G.stopReq) { stopRun(); return; }
      if (!G.step) setTimeout(playNext, fast ? 0 : 40 / save.speed);
    });
  }
  function beamResult(a) {
    var ev = null; a.events.forEach(function (e) { if (e.type === 'beam') ev = e; });
    var r = '…';
    if (ev && ev.kind) {
      if (ev.killed) r = '💥';
      else if (ev.ans != null && ev.bounce) r = ev.ans > 0 ? '↑' : '↓';
      else if (ev.bounce || ev.blocked) r = '✕';
      else if (ev.dmg) r = '−' + ev.dmg;
    }
    return { e: a.energy || 0, r: r };
  }
  function patternDone() {
    var r = G.outs[G.pat].result;
    if (r.status === 'clear' && G.pat < G.outs.length - 1 && !G.onePat) {
      AUDIO.sfx('sw');
      toast('パターン' + (G.pat + 1) + ' クリア！ 次はパターン' + (G.pat + 2));
      var myTok = G.tok;
      setTimeout(function () {
        if (myTok !== G.tok) return;
        G.pat++; G.viewPat = G.pat;
        G.records = G.outs[G.pat].records; G.idx = 0; G.beams = []; updateBeams();
        resetWorld(true); G.dirty = true;
        setMarks([], 'run');
        renderInfo(VIEW.getRobotPos().y, G.st.inventory || 0, 0);
        if (G.stopReq) { stopRun(); return; }
        if (!G.step) setTimeout(playNext, 300 / save.speed);
      }, 900 / save.speed);
      return;
    }
    finishRun();
  }
  function lastInv(idx) {
    var bs = arenaBase(), inv = bs ? bs.inv : (G.st.inventory || 0);
    for (var i = 0; i < idx; i++) G.records[i].acts.forEach(function (a) { a.events.forEach(function (e) { if (e.type === 'place') inv = e.inv; }); });
    return inv;
  }
  function stopRun() {
    if (G.mode === 'watch') { endWatch(false); return; }
    setRunUI(false); setMark(null, 'run');
    log({ e: 'run', s: G.st.id, r: 'stop', b: SIM.projectBlocks(G.st, G.proj), tu: G.idx });
    renderInfo(VIEW.getRobotPos().y, G.st.inventory ? lastInv(G.idx) : 0, null);
    showBubble('止めたよ。', 'info', [{ t: '最初にもどす', act: 'reset' }, { t: 'OK', act: 'close' }]);
  }
  function warnInfo(ev, res) {
    if (res.warnings && res.warnings.length) { ev.w = res.warnings.length; ev.wc = res.warnings[0].code; }
    if (res.failedTest != null) ev.pat = res.failedTest + 1;
    return ev;
  }
  function warnLine(res, top) {
    var ws = res.warnings || [];
    if (!ws.length) return '';
    return (top ? '' : '<br>') + 'うまくできなかった命令が<b>' + ws.length + '個</b>あったよ。最初は「' + esc(ws[0].reason) + '」（黄色のブロック）。';
  }
  // 条件のブロックを使っているときの、しらべ方のひとこと
  function condTip() {
    var has = false;
    function walk(l) { l.forEach(function (n) { if (n.op === 'if' || n.op === 'while' || n.op === 'until') has = true; if (n.body) walk(n.body); if (n.els) walk(n.els); }); }
    for (var k in G.proj) walk(G.proj[k]);
    return has ? '<br><small>「1ターン」で進めると、条件が ✓（合った）✗（合わなかった）で光るよ。</small>' : '';
  }
  function projText() {
    return G.tabs.filter(function (t) { return G.proj[t.key].length; }).map(function (t) { return (G.tabs.length > 1 ? '[' + tabLabel(t) + '] ' : '') + shortText(G.proj[t.key]); }).join(' ');
  }
  function finishRun() {
    if (G.mode === 'watch') { endWatch(true); return; }
    var res = G.result, st = G.st;
    setRunUI(false);
    setMark(null, 'run');
    var b = SIM.projectBlocks(st, G.proj);
    var patTxt = st.tests && res.failedTest != null ? 'パターン' + (res.failedTest + 1) + 'で：' : '';
    renderInfo(VIEW.getRobotPos().y, st.inventory ? lastInv(G.idx) : 0, G.records.length ? G.records[G.records.length - 1].turn : 0);
    if (G.vs) { vsResult(res); return; }
    if (res.status === 'clear' && st.lesson) { lessonClear(); return; }
    if (res.status === 'clear' && st.story) { storyClear(res); return; }
    if (res.status === 'clear' && st.arena) { arenaClear(res); return; }
    if (res.status === 'roundEnd' && st.arena) { arenaRoundEnd(res); return; }
    if (res.status === 'clear') {
      var gr = SIM.grade(st, res), ss = st.custom ? {} : sst(skey(st));
      var newB = { c: gr.clear && !ss.c, s: gr.short && !ss.s, f: gr.fast && !ss.f };
      var wasPassed = !!ss.p;
      if (gr.clear) ss.c = 1; if (gr.short) ss.s = 1; if (gr.fast) ss.f = 1;
      if (gr.passed) ss.p = 1;
      if (gr.clean && (ss.bb == null || res.blocks < ss.bb)) { ss.bb = res.blocks; ss.best = SIM.projectSpec(G.proj); }
      if (gr.clean && (ss.bt == null || res.turns < ss.bt)) ss.bt = res.turns;
      writeSave();
      log(warnInfo({ e: 'run', s: st.id, r: 'clear', b: res.blocks, tu: res.turns, sh: gr.short ? 1 : 0, fa: gr.fast ? 1 : 0, ps: gr.passed ? 1 : 0, prog: projText() }, res));
      if (gr.passed && !wasPassed) log({ e: 'pass', s: st.id, dur: Date.now() - G.t0 });
      AUDIO.sfx('clear');
      var clTok = G.tok;
      VIEW.celebrate().then(function () {
        if (clTok !== G.tok || screen !== 'scGame') return; // 演出のあいだに「←」で出ていたら、結果を出さない
        // 章のさいごのチャレンジをはじめてクリアしたら、章クリアの帯を出してから結果を出す（大事な区切りを文字だけで済ませない）
        var chEnd = gr.passed && !wasPassed && BY_ID[st.id] === st && !chapterOf(st).extra && !STAGES.some(function (s2) { return s2.ch === st.ch && s2.index > st.index; });
        if (chEnd) chapterBanner(st, function () { showResult(res, gr, newB, wasPassed); });
        else setTimeout(function () { showResult(res, gr, newB, wasPassed); }, 250);
      });
      renderGoals();
    } else {
      log(warnInfo({ e: 'run', s: st.id, r: res.status, c: res.code, b: b, tu: res.turns, prog: projText() }, res));
      if (res.tab && res.tab !== G.tab && G.proj[res.tab]) switchTab(res.tab, true);
      if (res.status === 'fail') {
        if (res.nodeId) setMark(res.nodeId, 'err');
        if (res.rid != null && (res.code === 'magma' || res.code === 'enemyHit')) VIEW.flashRobot(res.rid);
        AUDIO.sfx('fail');
        if (st.arena && G.rounds.length) patTxt = roundWord(st) + (G.rounds.length + 1) + 'で：';
        showBubble('⚠ ' + patTxt + '<b>' + esc(res.reason) + '</b><br>' + (res.code === 'noPointsStart' ? 'ブロックをへらすか、「くり返す」でまとめて、コストを ' + (st.arena ? arBasePts() : st.points) + ' 以下にしよう。' : res.code === 'tooManyBlocks' ? '「くり返す」でまとめたりして、ブロックをへらそう。' : res.code === 'tooManyTurns' ? 'もっと近い道や、むだのない動きをさがそう。' : res.nodeId ? '赤くなったブロックを見直そう。' : 'タイミングや順番を見直そう。') + warnLine(res) + condTip(), 'warn', [{ t: '最初にもどす', act: 'reset' }, { t: st.arena ? '📖 しらべ方' : '💡 ヒント', act: 'hint' }]);
        if (!save.seen.hint && !st.custom) $('pHint').classList.add('pulse');
      } else if (res.status === 'limit') {
        if (res.nodeId) setMark(res.nodeId, 'err');
        AUDIO.sfx('fail');
        showBubble('⚠ ' + patTxt + '<b>' + esc(res.reason) + '</b>', 'warn', [{ t: '最初にもどす', act: 'reset' }]);
      } else {
        AUDIO.sfx('nope');
        showBubble('🤔 ' + patTxt + '<b>' + esc(res.reason) + '</b><br>' + (res.warnings.length ? warnLine(res, true) : 'ブロックを足したり、なおしたりしてみよう。') + condTip(), 'info', [{ t: '最初にもどす', act: 'reset' }, { t: st.arena ? '📖 しらべ方' : '💡 ヒント', act: 'hint' }]);
      }
    }
  }
  $('bRun').addEventListener('click', function () {
    if (G.vs && !G.running) { vsDone(); return; }
    if (G.running) {
      if (G.step) { G.step = false; setRunUI(true); playNext(); }
      else { G.stopReq = true; }
      return;
    }
    if (startRun(false)) playNext();
  });
  $('bStep').addEventListener('click', function () {
    if (G.vs && !G.running) { toast('対戦では「できた！」をおしてね'); return; }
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
    if (G.running && G.mode === 'watch') { if (!G.busy) endWatch(false); return; }
    if (G.running) {
      if (!G.step || G.busy) return;
      G.tok = ++TOK; setRunUI(false); setMark(null, 'run');
      log({ e: 'run', s: G.st.id, r: 'stop', b: SIM.projectBlocks(G.st, G.proj), tu: G.idx });
    }
    AUDIO.sfx('tap'); resetWorld(); hideBubble();
  });
  $('vRotL').addEventListener('click', function () { AUDIO.sfx('turn'); VIEW.rotate(-1); });
  $('vRotR').addEventListener('click', function () { AUDIO.sfx('turn'); VIEW.rotate(1); });
  $('vCut').addEventListener('click', function () { var on = !VIEW.isCutaway(); VIEW.setCutaway(on); $('vCut').classList.toggle('on', on); AUDIO.sfx('tap'); toast(on ? 'ロボットより上のブロックを消したよ' : '全部表示'); });
  $('gBack').addEventListener('click', function () {
    if (G.running) { G.stopReq = true; G.step = false; }
    AUDIO.sfx('tap'); var custom = G.st && G.st.custom, ar = G.st && G.st.arena, story = G.st && G.st.story, party = G.vs || G.coop || (G.st && G.st.lesson); leaveStage();
    if (story) showStory(); else if (party) showParty(); else if (custom) openMaker(); else if (ar) showArena(); else showSelect();
  });
  function leaveStage() {
    if (!G.st) return;
    log({ e: 'leave', s: G.st.id, dur: Date.now() - G.t0, ps: passed(G.st.id) ? 1 : 0 });
    G.tok = ++TOK; G.running = false; G.busy = false; G.step = false;
    G.moving = null; dndCancel();
    if (G.mode === 'watch') { G.mode = 'normal'; G.quiz = null; G.watchSave = null; }
    G.vs = null; G.coop = false;
    guideEnd();
    setRunUI(false);
  }

  /* ---------- 結果 ---------- */
  var SKINS = [
    { id: 'default', name: 'いつもの', col: ['#3aa0ff', '#ffc93c', '#ff5a5f'], need: null },
    { id: 'sakura', name: 'さくら（リボンつき）', col: ['#ff8fc7', '#ff9fd0', '#ff6fae'], need: '1-6', cond: '1章のチャレンジをクリアすると使える' },
    { id: 'night', name: 'ナイト（黒と金）', col: ['#2b2f3a', '#ffd34d', '#3a3f4f'], need: '3-6', cond: '3章のチャレンジをクリアすると使える' },
    { id: 'gold', name: 'ゴールド（ぴかぴか）', col: ['#ffd34d', '#ffe680', '#ffbf1a'], need: '6-6', cond: '6章のチャレンジをクリアすると使える' },
    { id: 'danboru', name: 'ダンボール', col: ['#c8955a', '#d9a86c', '#8a5a2b'], cnt: 's', n: 20, cond: '◆短いバッジを20個集めると使える' },
    { id: 'panda', name: 'パンダ', col: ['#ffffff', '#1b1b2a', '#ffffff'], cnt: 'f', n: 20, cond: '⚡速いバッジを20個集めると使える' },
    { id: 'sushi', name: 'おすし', col: ['#ff8a5c', '#fdfdf6', '#1f3d2a'], need: '14-6', cond: '14章のチャレンジをクリアすると使える' }
  ];
  function badgeCount(k) { var n = 0; for (var id in save.st) if (save.st[id][k] && BY_ID[id]) n++; return n; }
  function skinOk(sk) { return save.unlockAll || (!sk.need && !sk.cnt) || (sk.need && passed(sk.need)) || (sk.cnt && badgeCount(sk.cnt) >= sk.n); }
  function showResult(res, gr, newB, wasPassed) {
    var st = G.st;
    if (st.custom) {
      modalActs.mkBack = function () { closeModal(); leaveStage(); openMaker(); };
      modalActs.close = closeModal;
      modal('<h3>🎉 クリア！</h3><p>自分で作ったステージを、' + res.blocks + 'このブロック・' + res.turns + 'ターンでクリアしたよ。</p><p class="small">「📋 コード」をコピーすると、友だちにも遊んでもらえるよ。</p><div class="mrow"><button class="btn primary" data-act="mkBack">作るにもどる</button><button class="btn" data-act="close">もう一度</button></div>', { center: true });
      return;
    }
    var items = [
      { k: 'c', on: gr.clear, n: newB.c, em: '✓', t: 'クリア', v: res.blocks + '個・' + res.turns + 'ターン' },
      { k: 's', on: gr.short, n: newB.s, em: '◆', t: '短い', v: 'ブロック' + st.target.blocks + '個以内' },
      { k: 'f', on: gr.fast, n: newB.f, em: '⚡', t: '速い', v: (st.tests ? '合計' : '') + st.target.turns + 'ターン以内' }
    ];
    var h = '<h3>' + (gr.passed ? '🎉 クリア！' : 'クリア！ でも…') + '</h3>';
    if (st.tests) h += '<p class="small" style="text-align:center">' + st.tests.length + 'つのパターン、全部クリアできたよ。</p>';
    h += '<div class="result-badges">' + items.map(function (it) {
      return '<div class="rb ' + it.k + (it.on ? ' on' : '') + '" data-k="' + it.k + '"><div class="em">' + it.em + '</div><div class="t">' + it.t + (it.n ? ' NEW' : '') + '</div><div class="v">' + it.v + '</div></div>';
    }).join('') + '</div>';
    var ss = sst(st.id);
    if (!gr.clean) h += '<p>⚠ うまくできなかった命令が<b>' + res.warnings.length + '個</b>あったので、「短い」「速い」バッジはもらえないよ。黄色のブロックを見直そう（最初は「' + esc(res.warnings[0].reason) + '」）。</p>';
    if (!gr.passed && st.required === 'fast') {
      h += '<p>このステージは<b>「速い」バッジ</b>が必要。' + (st.tests ? 'パターンの合計で' : '') + '<b>' + st.target.turns + 'ターン以内</b>にしよう（今は' + res.turns + 'ターン）。' + (gr.clean ? '' : 'うまくできなかった命令もなくそう。') + '</p>';
    } else if (!gr.passed) {
      if (gr.clean) h += '<p>このステージは<b>「短い」バッジ</b>が必要。ブロックを<b>' + st.target.blocks + '個以内</b>にしてみよう（今は' + res.blocks + '個）。</p>';
      else h += '<p>このステージは<b>「短い」バッジ</b>が必要。うまくできなかった命令をなくして、ブロックを<b>' + st.target.blocks + '個以内</b>にしよう。</p>';
    }
    if (!gr.passed) {
      var canSkip = !save.skip[st.ch] && G.runs >= 3;
      h += '<div class="mrow"><button class="btn primary" data-act="close">直す</button><button class="btn" data-act="rHint">💡 ヒント</button></div>';
      if (canSkip) h += '<div class="mrow"><button class="btn ghost" data-act="rSkip">とばして次へ（' + st.ch + '章で1回だけ）</button></div>';
    } else {
      if (gr.clean && !gr.short) h += '<p class="small">ブロックを' + st.target.blocks + '個以内にすると「短い」バッジ。</p>';
      else if (gr.clean && !gr.fast) h += '<p class="small">' + st.target.turns + 'ターン以内で「速い」バッジ。</p>';
      var next = STAGES[st.index + 1];
      h += '<div class="mrow">' + (next ? '<button class="btn primary" data-act="rNext">次へ ▶</button>' : '<button class="btn primary" data-act="rList">ステージ一覧へ</button>') +
        '<button class="btn" data-act="close">もう一度</button></div>';
      if (next) h += '<div class="mrow"><button class="btn ghost" data-act="rList">ステージ一覧</button></div>';
    }
    // スキンの解放
    var unlockMsg = '';
    SKINS.forEach(function (sk) {
      if (sk.cnt && skinOk(sk) && !save.seen['skin_' + sk.id] && !st.custom) { save.seen['skin_' + sk.id] = 1; writeSave(); unlockMsg += '<p style="text-align:center;background:#3a1d33;border-radius:12px;padding:8px">🎀 着せかえ「' + esc(sk.name) + '」が使えるようになった！</p>'; return; }
      if (!sk.need || sk.need !== st.id || !gr.passed || wasPassed || save.seen['skin_' + sk.id]) return;
      save.seen['skin_' + sk.id] = 1; if (sk.id === 'sakura') save.seen.sakura = 1; writeSave();
      unlockMsg += '<p style="text-align:center;background:#3a1d33;border-radius:12px;padding:8px">🎀 着せかえ「' + esc(sk.name) + '」が使えるようになった！<br><span class="small">1人モードの「着せかえ」から変えられるよ</span></p>';
    });
    ARENAS.forEach(function (a) {
      if (a.unlock !== st.id || !gr.passed || wasPassed || save.seen['ar_' + a.id]) return;
      save.seen['ar_' + a.id] = 1; writeSave();
      unlockMsg += '<p style="text-align:center;background:#4a1d2f;border-radius:12px;padding:8px">⚔️ ' + (a.aindex === 0 ? '「じっせんモード」で遊んでみよう！<br><span class="small">広いマップで、ポイントをきそおう。タイトルの「1人モード」と、ステージ一覧の3章の下から行けるよ</span><br><button class="btn small-btn" data-act="arGo">じっせんモードへ</button>' : 'じっせん「' + esc(a.name) + '」がおすすめになったよ！') + '</p>';
      modalActs.arGo = function () { closeModal(); leaveStage(); G.arenaFrom = 'solo'; showArena(); };
    });
    if (gr.passed && !wasPassed && st.id === lastMain().id) unlockMsg += '<p style="text-align:center;background:#1d3a2a;border-radius:12px;padding:8px">🏆 ステージモードぜんぶクリア！ ステージの章タブの「おまけ」でも遊んでみよう。</p>';
    if (gr.passed && !wasPassed && !STAGES[st.index + 1]) unlockMsg += '<p style="text-align:center">おまけのステージも全部クリア！ 遊んでくれてありがとう。</p>';
    h += unlockMsg;
    modalActs.rNext = function () { closeModal(); leaveStage(); openStage(STAGES[st.index + 1].id); };
    modalActs.rList = function () { closeModal(); leaveStage(); showSelect(); };
    modalActs.rHint = function () { closeModal(); openHint(); };
    modalActs.rSkip = function () {
      save.skip[st.ch] = st.id; ss.p = 1; ss.skipped = 1; writeSave();
      log({ e: 'skip', s: st.id });
      closeModal(); toast('とばしたよ。あとでまたちょうせんできるよ');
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
    if (unlockMsg.indexOf('着せかえ') >= 0) setTimeout(function () { AUDIO.sfx('unlock'); }, delay + 100);
  }

  /* ---------- マスをタップしてしらべる ---------- */
  var CELL_NAME = { grass: '草', dirt: '土', stone: '石（こわせない）', sand: '砂（工事ロボでこわせる）', snow: '雪のかべ（こわせる）', wood: '木の板（工事ロボでこわせる）', placed: '置いたブロック（工事ロボでこわせる）', cooled: '固まったマグマ（工事ロボでこわせる）' };
  var OBJ_NAME = { me: 'このロボット', robot: 'ほかのロボット', enemy: '敵', rock: '岩（こうげきでこわせる）', crystal: 'クリスタル', vt: '相手の的', coin: 'コイン（上に乗ると取れる）', treasure: '宝のうまった砂の山（こわすと出てくる）', goal: 'ゴール', base: 'きょてん（守るところ。敵が入ったら負け）', cargo: '荷物' };
  VIEW.onTap(function (x, z) {
    if (!G.st || $('scGame').classList.contains('hidden') || G.running) return;
    var c = VIEW.cellInfo(x, z), R = c.robot;
    if (!R) return;
    var DXs = [0, 1, 0, -1], DZs = [-1, 0, 1, 0], dx = x - R.x, dz = z - R.z, rd = (R.d + 1) % 4;
    var f = dx * DXs[R.d] + dz * DZs[R.d], r = dx * DXs[rd] + dz * DZs[rd];
    var where = f === 0 && r === 0 ? 'ロボットのいるマス' : [f ? (f > 0 ? '前へ' + f : '後ろへ' + -f) : '', r ? (r > 0 ? '右へ' + r : '左へ' + -r) : ''].filter(Boolean).join('・') + 'マス';
    var hgt = c.top + 1, diff = hgt - R.y, hs = c.top < 0 ? '穴（落ちる）' : '高さ' + hgt + (diff === 1 ? '（1だん高い：ジャンプでのぼれる）' : diff > 1 ? '（高すぎてのぼれない）' : diff < 0 ? '（ひくい）' : '');
    var what = c.objs.length ? c.objs.map(function (o) { return OBJ_NAME[o] || o; }).join('・') : (CELL_NAME[c.block] || '');
    VIEW.markTap(x, z, f, r, R.d);
    toast(where + '　' + hs + (what ? '　' + what : ''), 4200);
  });


  /* ---------- ストーリーモード：ステージを続けて守る。ポイント・ロボット・ブロックを引き継ぐ。いつでも自動でセーブ ---------- */
  //   save.story = { si: いまのステージ, pts: 持ち点, owned: 持っているブロック, pw: 武器の強さの段階, roster: [{ id, t, n, prog }], deploy: 出発したロボットの id（ステージのとちゅうなら）, nid }
  function storyNew() {
    var r = STORY.start.robots.map(function (t, i) { return { id: i + 1, t: t, n: 1, prog: [] }; });
    save.story = { si: 0, pts: 0, owned: {}, pw: 0, roster: r, deploy: null, nid: r.length + 1, t0: Date.now() };
    writeSave();
  }
  function sty() { return save.story; }
  function robotName(r) { var same = sty().roster.filter(function (x) { return x.t === r.t; }); return ROBOT_NAME[r.t] + (same.length > 1 ? r.n : ''); }
  function storyKey(sd) { return 'story-' + sd.id; }
  function storyPal(st) {
    var L = learned(), base = { fwd: 1, right: 1, left: 1, jump: 1, attack: 1, pick: 1, drop: 1, place: 1, dig: 1, wait: 1, rep: 1 };
    var ok = function (o) { return base[o] || L.ops[o] || L.all; };
    for (var k in st.palette) st.palette[k] = st.palette[k].filter(ok);
    st.conds = (st.conds || []).filter(function (c) { return L.conds[c] || L.all; });
    if (!st.conds.length) delete st.conds;
    return st;
  }
  // 出発中のステージ（えらんだロボットで組み立てる）
  function storyCur() {
    var S = sty(), sd = STORY.stages[S.si];
    if (!sd || !S.deploy) return null;
    var rs = S.deploy.map(function (id) { return S.roster.filter(function (r) { return r.id === id; })[0]; });
    var st = storyStage(sd, rs.map(function (r) { return r.t; }), S.pts, S.owned, STORY.power[S.pw], S.jars || 0);
    st.id = storyKey(sd); st.name = 'ストーリー' + (sd.sindex + 1) + '「' + sd.name + '」'; st.label = 'ストーリー' + (sd.sindex + 1);
    if (S.dslots && S.dslots.length === st.robots.length) { st.robots.forEach(function (r, i) { r.at = S.dslots[i].slice(); }); st.start = st.robots[0].at; }
    st.intro = sd.story; st.skin = sd.skin; st.target = { score: 0, blocks: 0, turns: 0 };
    if (sd.jarAt && st.jars > 0 && !sd.magma) st.intro += ' 持ってきたマグマのつぼが、つぼ置き場に' + st.jars + 'こあるよ。'; // 持ってきた子にだけ言う
    return storyPal(st);
  }
  function showStory() {
    show('scStory'); VIEW.stopTitle(); AUDIO.playBgm('title');
    if (!sty()) {
      $('stList').innerHTML = '<div class="so-card st-intro">' + pxIcon('story') + '<div><b>ロボット村を守れ！</b><span>' + STORY.stages.length + 'つのステージを続けて守るお話。ステージの前に、どのロボットを出すかを自分でえらぶ。のこったポイントとロボット、買ったブロックは、次のステージへ持っていける。<br>ぜんぶで1時間くらい。とちゅうでやめても、自動でセーブしているので、続きから遊べるよ。</span></div></div>' +
        '<div class="ar-row" style="justify-content:center"><button class="btn primary" data-sto="new">はじめる</button></div>';
      return;
    }
    var S = sty(), sd = STORY.stages[S.si], done = S.si >= STORY.stages.length;
    var h = '<div class="st-steps">' + STORY.stages.map(function (x, i) { return '<span class="' + (i < S.si ? 'ok' : i === S.si ? 'now' : '') + '">' + (i < S.si ? '✓' : i + 1) + '</span>'; }).join('<i></i>') + '</div>';
    h += '<div class="st-stat"><span>持ち点 <b>' + S.pts + '</b></span><span>武器の強さ <b>' + STORY.power[S.pw] + '</b></span>' + (S.jars ? '<span>マグマのつぼ <b>' + S.jars + '</b></span>' : '') + '</div>';
    h += '<div class="st-robots">' + S.roster.map(function (r) { return '<span class="st-rb">' + pxIcon(r.t) + esc(robotName(r)) + '</span>'; }).join('') + '</div>';
    if (done) {
      h += '<div class="so-card st-intro">' + pxIcon('story') + '<div><b>ロボット村を守りきった！</b><span>さいごにのこったポイント <b>' + S.pts + '</b> 点がスコア。ランキングにのったよ。</span></div></div>' + storyRankHtml();
      h += '<div class="ar-row" style="justify-content:center"><button class="btn primary" data-sto="reset">もう一度はじめから</button></div>';
      $('stList').innerHTML = h; return;
    }
    var inStage = !!S.deploy, rounds = inStage ? ((save.st[storyKey(sd)] || {}).rounds || []).length : 0;
    h += '<div class="ar-card st-stage"><div class="ar-top"><span class="ar-no">' + (S.si + 1) + '</span><h3>' + esc(sd.name) + '</h3></div>' +
      '<div class="ar-meta">' + esc(sd.story) + '<br>ウェーブ ' + sd.waves.length + '　ロボットを置ける場所 ' + sd.slots.length + '　このステージでもらえるポイント ' + sd.stipend + (sd.reward ? '　クリアすると ' + ROBOT_NAME[sd.reward] + 'が仲間になる' : '') + '</div>' +
      '<div class="ar-row">' + (inStage ? '<button class="btn primary" data-sto="go">続きから（ウェーブ' + (rounds + 1) + '）</button><button class="btn" data-sto="redo">出発しなおす</button>' : '<button class="btn primary" data-sto="deploy">出発する</button>') + '</div></div>';
    h += '<h3 class="pt-h">お店</h3><div class="ar-card"><div class="ar-meta">' + (inStage ? 'ステージのとちゅうは買えないよ。ステージの前に買おう。' : 'ポイントで、ロボットをふやしたり、武器を強くしたりできる。使ったポイントはスコアからへるよ。') + '</div><div class="st-shop">';
    ['carrier', 'weapon', 'builder'].forEach(function (t) { h += '<button class="btn small-btn ib" data-buy="' + t + '"' + (inStage || S.pts < STORY.shop[t] ? ' disabled' : '') + '>' + pxIcon(t) + ROBOT_NAME[t] + '　' + STORY.shop[t] + '</button>'; });
    if (S.pw + 1 < STORY.power.length) h += '<button class="btn small-btn" data-buy="power"' + (inStage || S.pts < STORY.powerCost[S.pw + 1] ? ' disabled' : '') + '>武器の強さ ' + STORY.power[S.pw] + '→' + STORY.power[S.pw + 1] + '　' + STORY.powerCost[S.pw + 1] + '</button>';
    h += '</div></div>';
    h += '<div class="ar-row" style="justify-content:center;margin-top:18px"><button class="btn ghost small-btn" data-sto="reset">はじめからやり直す</button></div>';
    $('stList').innerHTML = h;
  }
  function storyRankHtml() {
    var rk = rankOf('story');
    if (!rk.length) return '';
    return '<div class="hsec"><b>ランキング（このタブレット・スマホの中）</b><table class="rank"><tr><th></th><th>名前</th><th>スコア</th></tr>' + rk.map(function (r, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.n) + '</td><td><b>' + r.s + '</b></td></tr>'; }).join('') + '</table></div>';
  }
  $('stList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sto]'), S = sty();
    if (b) {
      var a = b.dataset.sto; AUDIO.sfx('tap');
      if (a === 'new') { storyNew(); showStory(); return; }
      if (a === 'reset') {
        modalActs.stReset = function () { closeModal(); STORY.stages.forEach(function (sd) { delete save.st[storyKey(sd)]; }); storyNew(); showStory(); };
        modalActs.close = closeModal;
        modal('<h3>はじめからやり直す？</h3><p>ステージ1にもどって、ポイントやロボットも、はじめの状態になるよ。</p><div class="mrow"><button class="btn primary" data-act="stReset">はじめから</button><button class="btn ghost" data-act="close">やめる</button></div>', { center: true });
        return;
      }
      if (a === 'deploy') { storyDeploy(); return; }
      if (a === 'go') { openStage(storyCur()); return; }
      if (a === 'redo') {
        modalActs.stRedo = function () { closeModal(); var sd = STORY.stages[S.si]; delete save.st[storyKey(sd)]; S.deploy = null; writeSave(); storyDeploy(); };
        modalActs.close = closeModal;
        modal('<h3>出発しなおす？</h3><p>このステージをウェーブ1からやり直して、出すロボットもえらびなおせるよ（ポイントはステージのはじめにもどる）。</p><div class="mrow"><button class="btn primary" data-act="stRedo">出発しなおす</button><button class="btn ghost" data-act="close">やめる</button></div>', { center: true });
        return;
      }
    }
    var bu = e.target.closest('[data-buy]');
    if (bu && !bu.disabled) {
      var t = bu.dataset.buy;
      if (t === 'power') { S.pts -= STORY.powerCost[S.pw + 1]; S.pw++; toast('武器の強さが ' + STORY.power[S.pw] + ' になった'); }
      else { S.pts -= STORY.shop[t]; var n = S.roster.filter(function (r) { return r.t === t; }).length + 1; S.roster.push({ id: S.nid++, t: t, n: n, prog: [] }); toast(ROBOT_NAME[t] + 'が仲間になった'); }
      AUDIO.sfx('clear'); writeSave(); log({ e: 'storyBuy', b: t, pts: S.pts }); showStory();
    }
  });
  $('stBack').addEventListener('click', function () { AUDIO.sfx('tap'); showSolo(); });
  // 上から見た小さな地図（置き場の番号・きょてん・タレット置き場・敵の来る方向）
  function storyMap(sd, pick) {
    var W = sd.h[0].length, D = sd.h.length, c = 12, h = '<svg class="st-map" viewBox="0 0 ' + W * c + ' ' + D * c + '" shape-rendering="crispEdges">';
    sd.h.forEach(function (row, z) { row.split('').forEach(function (ch, x) { var col = ch === '.' ? '#2a4f8a' : +ch >= 3 ? '#555c6e' : +ch === 2 ? '#7fb85a' : '#9ad36a'; h += '<rect x="' + x * c + '" y="' + z * c + '" width="' + c + '" height="' + c + '" fill="' + col + '"/>'; }); });
    var spawns = {}; sd.waves.forEach(function (wv) { wv.spawns.forEach(function (sp) { spawns[sp[1] + ',' + sp[2]] = 1; }); });
    Object.keys(spawns).forEach(function (k) { var p = k.split(','); h += '<rect x="' + p[0] * c + '" y="' + p[1] * c + '" width="' + c + '" height="' + c + '" fill="#e0443a"/>'; });
    (sd.depots || []).forEach(function (q) { h += '<rect x="' + (q[0] * c + 2) + '" y="' + (q[1] * c + 2) + '" width="' + (c - 4) + '" height="' + (c - 4) + '" fill="#ffd34d"/>'; });
    h += '<rect x="' + (sd.defend[0] * c + 1) + '" y="' + (sd.defend[1] * c + 1) + '" width="' + (c - 2) + '" height="' + (c - 2) + '" fill="#c9b48a" stroke="#5a3a1a" stroke-width="1.5"/>';
    sd.slots.forEach(function (q, i) {
      var on = pick && pick[i];
      h += '<circle cx="' + (q[0] * c + c / 2) + '" cy="' + (q[1] * c + c / 2) + '" r="' + (c / 2 - 0.5) + '" fill="' + (on ? '#3d8bff' : '#ffffff') + '" stroke="#13204a" stroke-width="1.2"/><text x="' + (q[0] * c + c / 2) + '" y="' + (q[1] * c + c / 2 + 3.5) + '" text-anchor="middle" font-size="9" font-weight="900" fill="' + (on ? '#fff' : '#13204a') + '">' + (i + 1) + '</text>';
    });
    return h + '</svg>';
  }
  function storyDeploy() {
    var S = sty(), sd = STORY.stages[S.si], pick = sd.slots.map(function () { return null; });
    // はじめは、模範解答と同じしゅるいのロボットを順に入れておく
    var used = {};
    (sd.modelRobots || []).forEach(function (t, i) { var r = S.roster.filter(function (x) { return x.t === t && !used[x.id]; })[0]; if (r && i < pick.length) { pick[i] = r.id; used[r.id] = 1; } });
    function draw() {
      var h = '<h3>出発するロボット</h3>' + storyMap(sd, pick) +
        '<p class="small">白い丸の番号が、ロボットを置く場所。茶色がきょてん、黄色がタレット置き場、赤が敵の出てくるところ。それぞれの場所に出すロボットをえらぼう。</p>';
      sd.slots.forEach(function (q, i) {
        h += '<div class="vs-lv"><b class="st-no">' + (i + 1) + '</b><select data-slot="' + i + '"><option value="">（出さない）</option>' + S.roster.map(function (r) { var taken = pick.indexOf(r.id) >= 0 && pick[i] !== r.id; return '<option value="' + r.id + '"' + (pick[i] === r.id ? ' selected' : '') + (taken ? ' disabled' : '') + '>' + esc(robotName(r)) + (r.prog && r.prog.length ? '（プログラムあり）' : '') + '</option>'; }).join('') + '</select>' + '<span class="small">' + ['上向き', '右向き', '下向き', '左向き'][q[2]] + '</span></div>';
      });
      h += '<p class="small">前のステージで使ったプログラムは、そのロボットといっしょに持っていく（はじめに入っている）。</p>';
      h += '<div class="mrow"><button class="btn primary" data-act="stGo">出発！</button><button class="btn ghost" data-act="close">やめる</button></div>';
      modal(h, { center: true });
    }
    $('mbox').onchange = function (e) {
      var sl = e.target.closest('[data-slot]'); if (!sl) return;
      pick[+sl.dataset.slot] = sl.value ? +sl.value : null; draw();
    };
    modalActs.stGo = function () {
      var ids = pick.filter(function (x) { return x != null; });
      if (!ids.length) { toast('1台はえらんでね'); return; }
      // 置き場は、えらんだ番号の小さい順につめる
      var order = [], slots = [];
      pick.forEach(function (id, i) { if (id != null) { order.push(id); slots.push(sd.slots[i]); } });
      S.deploy = order; S.dslots = slots;
      var key = storyKey(sd), ss = sst(key), proj = {};
      order.forEach(function (id, i) { var r = S.roster.filter(function (x) { return x.id === id; })[0]; proj['r' + i] = r.prog || []; });
      ss.last = proj; ss.rounds = []; writeSave();
      log({ e: 'storyGo', s: sd.id, r: order.map(function (id) { return S.roster.filter(function (x) { return x.id === id; })[0].t; }), pts: S.pts });
      $('mbox').onchange = null; closeModal(); openStage(storyCur());
    };
    modalActs.close = function () { $('mbox').onchange = null; closeModal(); };
    draw();
  }
  function storyClear(res) {
    var S = sty(), sd = S && STORY.stages[S.si], a = res.arena || {}, spec = SIM.projectSpec(G.proj);
    // ほかのタブでストーリーをやり直したり消したりしていたら、記録しない（止まらないように）
    if (!S || !sd || !Array.isArray(S.deploy)) { toast('ほかの画面でストーリーが変わったので、記録できなかった', 3000); return; }
    S.deploy.forEach(function (id, i) { var r = S.roster.filter(function (x) { return x.id === id; })[0]; if (r) r.prog = spec['r' + i] || []; });
    var before = S.pts;
    S.pts = a.final; S.owned = a.owned || S.owned; S.deploy = null; S.dslots = null;
    if (res.jars != null) S.jars = Math.min(5, res.jars); // つぼ置き場にもどしたつぼと、運ぶロボが持っているつぼ
    var got = sd.reward;
    if (got) { var n = S.roster.filter(function (r) { return r.t === got; }).length + 1; S.roster.push({ id: S.nid++, t: got, n: n, prog: [] }); }
    delete save.st[storyKey(sd)];
    S.si++;
    var last = S.si >= STORY.stages.length, pos = -1;
    if (last) {
      var e = { n: nick(), s: S.pts, t: Date.now() - (S.t0 || Date.now()), d: Date.now() };
      var L = rankOf('story').concat([e]); L.sort(function (x, y) { return y.s - x.s || x.d - y.d; }); pos = L.indexOf(e); arRank.story = L.slice(0, 5); writeRank();
    }
    writeSave();
    log({ e: 'storyClear', s: sd.id, pts: S.pts, co: a.cost, ea: a.earned, tu: res.turns });
    AUDIO.sfx('clear');
    var stTok = G.tok;
    VIEW.celebrate().then(function () {
      if (stTok !== G.tok || screen !== 'scGame') return; // 演出のあいだに画面を出ていたら、結果は出さない（記録はもうしてある）
      var go = function (f) { setTimeout(f, 250); };
      if (last) go = function (f) { bigBanner('ストーリー', 'クリア！', 'ロボット村を守りきった', 'スコア ' + S.pts + ' 点', 'linear-gradient(90deg,#ff9a3d,#ffd34d)', f); };
      else if (got) go = function (f) { bigBanner(ROBOT_NAME[got], 'なかまになった！', sd.name + ' クリア', '', 'linear-gradient(90deg,#3d8bff,#5fd3ff)', f); };
      go(function () {
        modalActs.stNext = function () { closeModal(); leaveStage(); showStory(); };
        modal('<h3>ステージ' + (sd.sindex + 1) + '「' + esc(sd.name) + '」クリア！</h3>' +
          '<table class="ar-calc"><tr><td>はじめの持ち点（前から＋' + sd.stipend + '）</td><td>' + a.start + '</td></tr><tr><td>－ 使ったポイント</td><td>' + a.spent + '</td></tr><tr><td>＋ かせいだ</td><td>' + a.earned + '</td></tr><tr class="sum"><td>＝ 次へ持っていくポイント</td><td>' + a.final + '</td></tr></table>' +
          (got ? '<p class="ar-good">' + ROBOT_NAME[got] + 'が仲間になった！</p>' : '') +
          (res.jars != null ? '<p class="small">次へ持っていくマグマのつぼ：' + Math.min(5, res.jars) + 'こ</p>' : '') +
          (last ? '<p class="ar-good">ロボット村を守りきった！ スコア ' + S.pts + ' 点' + (pos >= 0 && pos < 5 ? '（ランキング ' + (pos + 1) + '位）' : '') + '</p>' : '<p class="small">ロボットのプログラムと、使ったブロックは、次のステージへ持っていくよ。</p>') +
          '<div class="mrow"><button class="btn primary" data-act="stNext">' + (last ? 'おわり' : '次のステージへ') + '</button></div>', { center: true });
      });
    });
  }

  /* ---------- 2人であそぶ（同じ端末で、協力・対戦） ---------- */
  var P_COL = ['#3d8bff', '#ff5a5a'];
  var VS_GOAL = { race: '🏁 先に旗へ', treasure: '💰 宝を多く', snow: '⛄ 雪だるまをたおせ', pole: '🚩 棒をたおせ' };
  function pName(i) { return (save.pn && save.pn[i]) || ['Aさん', 'Bさん'][i]; }
  function pShort(i) { if (i === 1 && G.vs && G.vs.cfg.opp === 'cpu') return 'CPU'; var n = pName(i); return n.length > 4 ? n.slice(0, 4) : n; }
  function tabPlayer(t) {
    if (G.vs) { var r = G.st.robots[t.rids[0]]; return r ? r.team : 0; }
    var ri = G.tabs.filter(function (x) { return x.kind === 'robot'; }).indexOf(t);
    return ri < 0 ? 0 : ri % 2;
  }
  function coopRoles() {
    var rt = G.tabs.filter(function (t) { return t.kind === 'robot'; });
    return '🤝 ' + [0, 1].map(function (p) { return '<b style="color:' + P_COL[p] + '">' + esc(pName(p)) + '</b>：' + rt.filter(function (t, i) { return i % 2 === p; }).map(function (t) { return esc(tabLabel(t)); }).join('・'); }).join('　');
  }
  function coopArenas() { return ARENAS.filter(function (a) { return arenaOpen(a) && !a.shared && SIM.tabsFor(a).filter(function (t) { return t.kind === 'robot'; }).length >= 2; }); }
  function partyCardHtml() {
    return '<button class="chap arena-entry party" data-party="1"><b>👥 2人であそぶ</b><span>1台のタブレットやスマホで、協力したり対戦したりしよう。はじめての人のれんしゅうもあるよ</span><i>▶</i></button>';
  }
  // 2人モード：れんしゅう・協力・対戦をタブで分ける（はじめての人には、れんしゅうを先に出す）
  function showParty(tab) {
    show('scParty'); VIEW.stopTitle(); AUDIO.playBgm('title');
    var done = save.pr || {}, nx = PRACTICE.filter(function (p) { return !done[p.id]; })[0];
    if (tab) G.ptTab = tab;
    if (!G.ptTab) G.ptTab = Object.keys(done).length ? 'coop' : 'learn';
    Array.prototype.forEach.call($('pTabs').children, function (b) { b.classList.toggle('on', b.dataset.pt === G.ptTab); });
    var h = '';
    if (G.ptTab === 'learn') h += '<div class="ar-head">1台のタブレットやスマホで、2人で遊ぶモード。</div><div class="ar-card pt-card pt-learn"><div class="ar-meta">はじめて遊ぶ人がいたら、先にいっしょにやろう。光るところを見ながら、1つずつやり方をおぼえられるよ。</div><div class="pt-ls">' +
      PRACTICE.map(function (p) { return '<button class="pt-l' + (done[p.id] ? ' ok' : '') + '" data-lesson="' + p.id + '"><i>' + (done[p.id] ? '✓' : p.lesson) + '</i><span><b>' + esc(p.name) + '</b><small>' + esc(p.uses) + 'で使う</small></span></button>'; }).join('') +
      '</div><div class="ar-row"><button class="btn primary" data-lesson="' + (nx || PRACTICE[0]).id + '">▶ ' + esc((nx || PRACTICE[0]).label) + (nx ? 'から' : 'からもう一度') + '</button></div></div>';
    if (G.ptTab === 'coop') h += '<div class="ar-head">1人1台ずつロボットを受け持って、いっしょにクリアをめざす。</div><div class="ar-grid">';
    if (G.ptTab === 'coop') COOPS.concat(coopArenas()).forEach(function (a) {
      var robots = SIM.robotsOf(a).map(function (r) { return ROBOT_ICO[r.t]; }).join(''), rk = rankOf(a.coop ? a.id : a.id + '_2p');
      h += '<div class="ar-card pt-card ar-mini"><div class="ar-top"><span class="ar-no co">🤝</span><h3>' + esc(a.name) + '</h3></div>' +
        '<div class="ar-meta">' + esc(missionText(a)) + '</div>' +
        '<div class="ar-sub">' + robots + (a.coop ? '' : '　じっせんから') + '</div>' +
        '<div class="ar-best">' + (rk.length ? '1位 <b>' + rk[0].s + '点</b> ' + esc(rk[0].n) : 'まだ記録なし') + '</div>' +
        '<div class="ar-row"><button class="btn primary" data-coop="' + a.id + '">▶ あそぶ</button></div></div>';
    });
    if (G.ptTab === 'coop') h += '</div>';
    if (G.ptTab === 'vs') h += '<div class="ar-head">相手に見えないようにプログラムを作って、同時に動かす。CPUと対戦もできるよ。</div><div class="pt-grid">';
    if (G.ptTab === 'vs') VERSUS.forEach(function (v) {
      var robots = v.robots.filter(function (r) { return r.team === 0; }).map(function (r) { return ROBOT_ICO[r.t]; }).join('');
      var rec = save.st[v.id] || {};
      h += '<div class="ar-card pt-card"><div class="ar-top"><span class="ar-no vs">' + (VS_GOAL[v.vs] || '').slice(0, 2) + '</span><h3>' + esc(v.name) + '</h3></div>' +
        '<div class="ar-meta">' + esc(v.intro) + '<br>1人 ' + robots + (v.layouts ? '　マップ' + v.layouts.length + 'しゅるい' : '') + (rec.w ? '　これまで ' + rec.w + '試合' : '') + '</div>' +
        '<div class="ar-row"><button class="btn primary" data-vs="' + v.id + '" data-opp="p2">👥 2人で対戦</button><button class="btn" data-vs="' + v.id + '" data-opp="cpu">🤖 CPUと対戦</button></div></div>';
    });
    if (G.ptTab === 'vs') h += '</div>';
    $('pList').innerHTML = h; $('pList').scrollTop = 0;
  }
  $('pTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-pt]'); if (b) { AUDIO.sfx('tap'); showParty(b.dataset.pt); } });
  $('pList').addEventListener('click', function (e) {
    var l = e.target.closest('[data-lesson]');
    if (l) { AUDIO.sfx('tap'); lessonOpen(l.dataset.lesson); return; }
    var c = e.target.closest('[data-coop]');
    if (c) { AUDIO.sfx('tap'); openStage(CO_ID[c.dataset.coop] || AR_ID[c.dataset.coop], { coop: true }); return; }
    var v = e.target.closest('[data-vs]');
    if (v) { AUDIO.sfx('tap'); vsSetup(VS_ID[v.dataset.vs], v.dataset.opp); }
  });
  $('ptBack').addEventListener('click', function () { AUDIO.sfx('tap'); showTitle(); });
  $('ptNames').addEventListener('click', function () { askNames(function () { showParty(); }); });
  function askNames(done, skip, cancel) {
    modalActs.nmOk = function () {
      var a = [0, 1].map(function (i) { return ($('pn' + i).value || '').replace(/[<>&"]/g, '').trim().slice(0, 8); });
      save.pn = a; writeSave(); closeModal(); if (done) done();
    };
    modalActs.nmSkip = function () { closeModal(); if (skip === true && done) done(); else if (cancel) cancel(); };
    modal('<h3>👥 2人の名前</h3><p class="small">ニックネームを入れよう（8文字まで）。本当の名前は入れないでね。</p>' +
      [0, 1].map(function (i) { return '<div class="mrow" style="align-items:center"><i class="pb p' + i + '">' + (i ? 'B' : 'A') + '</i><input id="pn' + i + '" class="nick" maxlength="8" value="' + esc((save.pn && save.pn[i]) || '') + '" placeholder="' + ['Aさん', 'Bさん'][i] + '"></div>'; }).join('') +
      '<div class="mrow"><button class="btn primary" data-act="nmOk">きめる</button><button class="btn ghost" data-act="nmSkip">' + (skip === true ? 'このままで' : 'やめる') + '</button></div>', { center: true });
  }
  /* ---------- はじめての人のれんしゅう ---------- */
  var VS_TIPS = {
    race: ['旗へは、すぐ下のマスからしか入れない。同じマスに同時に入ろうとすると、どちらも止まる', '「ジャンプ」：1マス前の、1だん上にのぼる。かべや台の上を通る道もある', '「こうげき」：前にいる相手に当てると、3ターンしびれて止まる。相手の作戦を読んで、使うところを決めよう'],
    treasure: ['「こわす［前］」：砂の山をこわすと宝が出てくる。その上に進むと取れる', 'コイン（1）は、その上に進むと取れる', '「置く［前］」：ブロックで、相手の道をふさげる（4こまで）'],
    snow: ['「こうげき」：前に雪玉を投げる（5マス先までとどく）', '雪だるまは3回当てるとたおれる', '雪のかべは、当てるとこわれる。相手のロボットに当てると、3ターンしびれて止まる'],
    pole: ['武器ロボ：「こうげき」で相手の棒をけずる。6回当てるとたおれる', '工事ロボ：「置く［前］」でかべを作って、自分の棒を守る（6こまで）', 'こうげきは、ロボットには当たらない（ロボットが立っていると、そこで止まる）']
  };
  function vsTipsHtml(v) { var t = VS_TIPS[v.vs]; return t ? '<div class="hsec"><b>🧩 使うブロック</b><ul class="help">' + t.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : ''; }
  var LESSON_LEARN = {
    pr1: ['「前に進む」は、数のマスだけ進む', '「右を向く」「左を向く」は、ロボットから見て右・左', '「▶ 実行」で、上のブロックから順に動く', 'まちがえたら ↶ でもどす。ブロックをタップすると消せる'],
    pr2: ['「持つ」で、前の荷物を持つ', '「下ろす」で、前に下ろす', '「1ターン」で1つずつ動かすと、まちがいを見つけやすい'],
    pr3: ['「ジャンプ」で、1マス前の1だん上へ', '「こうげき」で前にビーム（5マス先まで）。岩をこわせる'],
    pr4: ['「こわす［前］」で、前のブロックをこわす', '「置く」でブロックを置く。［前の下］にすると穴をうめられる']
  };
  function lessonOpen(id) {
    var p = PR_ID[id];
    if (!p.vs) { openStage(p); return; }
    modalActs.lvP2 = function () { closeModal(); var go = function () { vsStart(p, { opp: 'p2', cpu: 1, help: [0, 0] }); }; if (save.pn) go(); else askNames(go, true); };
    modalActs.lvCpu = function () { closeModal(); vsStart(p, { opp: 'cpu', cpu: 1, help: [0, 0] }); };
    modalActs.close = closeModal;
    modal('<h3>🔰 ' + esc(p.label + ' ' + p.name) + '</h3><p>' + esc(p.intro) + '</p>' + vsTipsHtml(p) +
      '<p class="small">交代しながら、相手に見えないようにプログラムを作って、同時に動かすれんしゅう。1人なら CPU とやってみよう。</p>' +
      '<div class="mrow"><button class="btn primary" data-act="lvP2">👥 2人で</button><button class="btn" data-act="lvCpu">🤖 1人で（CPUと）</button></div>', { center: true });
  }
  function lessonClear() {
    var st = G.st, nx = PRACTICE[st.lesson];
    G.lessonOk = true; guideEnd();
    save.pr = save.pr || {}; save.pr[st.id] = 1; writeSave();
    log({ e: 'lesson', s: st.id, dur: Date.now() - G.t0 });
    AUDIO.sfx('clear');
    renderGoals();
    var lnTok = G.tok;
    VIEW.celebrate().then(function () {
      if (lnTok !== G.tok || screen !== 'scGame') return;
      setTimeout(function () {
        modalActs.lnNext = function () { closeModal(); leaveStage(); lessonOpen(nx.id); };
        modalActs.toParty = function () { closeModal(); leaveStage(); showParty(); };
        modalActs.close = function () { closeModal(); resetWorld(); };
        modal('<h3>🎉 できた！</h3><p style="text-align:center">🔰 ' + esc(st.label + '「' + st.name + '」') + 'クリア</p>' +
          '<div class="hsec"><b>おぼえたこと</b><ul class="help">' + LESSON_LEARN[st.id].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="mrow">' + (nx ? '<button class="btn primary" data-act="lnNext">▶ ' + esc(nx.label + ' ' + nx.name) + '</button>' : '') + '<button class="btn" data-act="close">もう一度</button><button class="btn" data-act="toParty">2人モードへ</button></div>', { center: true });
      }, 250);
    });
  }
  // れんしゅうのガイド：光るところを1つずつ教える。wait があるステップは、その操作をするまで待つ（ほかのボタンもさわれる）
  function gOps() { var out = []; (function walk(l) { (l || []).forEach(function (n) { out.push(n); if (n.body) walk(n.body); if (n.els) walk(n.els); }); })(G.prog); return out; }
  function gHas(op) { return gOps().filter(function (n) { return n.op === op; }); }
  function gNum(n) { return n && n.n && n.n.k === 'num' ? n.n.v : null; }
  function gSel(n, k) { return n ? document.querySelector('#gProg [data-id="' + n.id + '"][data-k="' + k + '"]') : null; }
  function gAfter(a, b) { var o = gOps(), ia = -1; o.forEach(function (n, i) { if (ia < 0 && n.op === a) ia = i; }); return ia >= 0 && o.slice(ia + 1).some(function (n) { return n.op === b; }); }
  function PAL(op) { return '#gPalette [data-op="' + op + '"]'; }
  function gDone() { return !!G.lessonOk; }
  var RUN_T = '「▶ 実行」で動かそう。うまくいかなかったら、プログラムを直して、もう一度おそう。';
  var GUIDE = {
    pr1: [
      { at: '#gView', t: 'これがロボット。光っている旗（ゴール）まで動かそう。' },
      { at: PAL('fwd'), t: '下の「前に進む」をタップしよう。上のプログラムに入るよ。', wait: function () { return gHas('fwd').length > 0; } },
      { at: function () { return gSel(gHas('fwd')[0], 'n'); }, alt: '#gProg', t: '数のところをタップして「3」にしよう。3マス進むよ。', wait: function () { return gNum(gHas('fwd')[0]) === 3; } },
      { at: PAL('right'), t: 'つぎは「右を向く」をタップ。ロボットから見て右を向くよ。', wait: function () { return gAfter('fwd', 'right'); } },
      { at: PAL('fwd'), t: 'もう一度「前に進む」を入れよう。', wait: function () { return gHas('fwd').length >= 2; } },
      { at: function () { var f = gHas('fwd'); return gSel(f[f.length - 1], 'n'); }, alt: '#gProg', t: '数を「2」にしよう。', wait: function () { var f = gHas('fwd'); return f.length >= 2 && gNum(f[f.length - 1]) === 2; } },
      { at: '#pUndo', t: 'まちがえたときは ↶ で1つ前にもどせる。ブロックをタップすると、「消す」もできるよ。' },
      { at: '#bRun', t: '「▶ 実行」をおすと、プログラムのとおりに動くよ。おしてみよう！（うまくいかなかったら、直してもう一度）', wait: gDone }
    ],
    pr2: [
      { at: '#gView', t: '運ぶロボの前に荷物がある。荷物を、光っている印まで運ぼう。' },
      { at: PAL('pick'), t: '「持つ」をタップ。前の荷物を持ち上げるよ。', wait: function () { return gHas('pick').length > 0; } },
      { at: PAL('fwd'), t: '荷物を持ったまま進める。「前に進む」「右を向く」を使って、印のとなりまで行こう。印のほうを向いて止まるのがコツ。', wait: function () { return gAfter('pick', 'fwd') && gAfter('pick', 'right'); } },
      { at: PAL('drop'), t: 'さいごに「下ろす」。前に荷物を下ろすよ。', wait: function () { return gHas('drop').length > 0; } },
      { at: '#bStep', t: '「1ターン」をおすと、1つずつ動く。どこでまちがえたか見つけるときに使おう。' },
      { at: '#bRun', t: RUN_T, wait: gDone }
    ],
    pr3: [
      { at: '#gView', t: '武器ロボの前に、1だん高い段と、道をふさぐ岩がある。' },
      { at: PAL('jump'), t: '「ジャンプ」をタップ。1マス前の、1だん上にのぼるよ。', wait: function () { return gHas('jump').length > 0; } },
      { at: PAL('attack'), t: '「こうげき」をタップ。前にビームを出して、岩をこわすよ（5マス先までとどく）。', wait: function () { return gHas('attack').length > 0; } },
      { at: PAL('fwd'), t: 'あとは「前に進む」で旗まで。何マス進めばいいかな？', wait: function () { return gAfter('attack', 'fwd'); } },
      { at: '#bRun', t: RUN_T, wait: gDone }
    ],
    pr4: [
      { at: '#gView', t: '工事ロボの前に砂のかべ、その先に穴がある。' },
      { at: PAL('dig'), t: '「こわす［前］」をタップ。前のブロックをこわすよ。', wait: function () { return gHas('dig').length > 0; } },
      { at: PAL('fwd'), t: '「前に進む」を入れて、こわしたところへ1マス進もう。', wait: function () { return gAfter('dig', 'fwd'); } },
      { at: PAL('place'), t: '「置く［前］」をタップ。ブロックを置くよ。', wait: function () { return gHas('place').length > 0; } },
      { at: function () { return gSel(gHas('place')[0], 'where'); }, alt: '#gProg', t: '［前］のところをタップして「前の下」にしよう。前の穴をうめられるよ。', wait: function () { var p = gHas('place')[0]; return p && p.where === 'below'; } },
      { at: PAL('fwd'), t: '「前に進む」で旗まで行こう。', wait: function () { return gAfter('place', 'fwd'); } },
      { at: '#bRun', t: RUN_T, wait: gDone }
    ]
  };
  function vsGuide(p) {
    var me = function () { return pName(p); };
    return [
      { at: '#gRobotName', t: function () { return me() + 'のロボットは ' + (p ? '🔴（赤い旗）' : '🔵（青い旗）') + '。' + (G.vs.cfg.opp === 'cpu' ? '' : 'いまは' + me() + 'の番。相手は画面を見ないでね。'); } },
      { at: '#gView', t: 'まん中の旗に、先に着いた方の勝ち。段は「ジャンプ」でのぼるよ。' },
      { at: PAL('fwd'), t: '下のブロックでプログラムを作ろう。', wait: function () { return G.prog.length > 0; } },
      { at: '#bRun', t: 'できたら「✅ できた！」。作ったプログラムは、相手には見えないよ。' }
    ];
  }
  var GD = null;
  function guideStart(list) { guideEnd(); if (!list || !list.length) return; GD = { list: list.slice(), cur: null, timer: null }; guideNext(); }
  function guideEnd() {
    if (GD && GD.timer) clearInterval(GD.timer);
    GD = null;
    var ov = $('coach'); ov.classList.add('hidden'); ov.classList.remove('live'); ov.classList.remove('mini'); ov.onclick = null;
  }
  // 「やってみよう」の説明は ✕ や説明をタップすると小さくなる（光るわくは残る）。「💡 やることを見る」でもう一度出す
  $('coach').querySelector('.cbox').addEventListener('click', function (e) {
    var ov = $('coach');
    if (!ov.classList.contains('live')) return;
    e.stopPropagation(); ov.classList.add('mini'); AUDIO.sfx('tap');
  });
  $('coach').querySelector('.cmini').addEventListener('click', function (e) {
    e.stopPropagation(); var ov = $('coach'); ov.classList.remove('mini'); AUDIO.sfx('tap'); guidePlace(false);
  });
  function guideEl(at) {
    var e = typeof at === 'function' ? at() : document.querySelector(at);
    if (!e) return null;
    var q = e.getBoundingClientRect();
    return q.width > 0 && q.height > 0 ? e : null;
  }
  function guideNext() {
    if (!GD) return;
    if (GD.timer) { clearInterval(GD.timer); GD.timer = null; }
    var s = GD.list.shift();
    if (!s) { guideEnd(); return; }
    if (s.wait && s.wait()) { guideNext(); return; }
    GD.cur = s;
    var ov = $('coach');
    ov.classList.toggle('live', !!s.wait);
    ov.classList.remove('mini');
    ov.querySelector('.cok').textContent = s.wait ? 'やってみよう 👆（✕ でかくせる）' : 'タップしてつぎへ ▶';
    ov.querySelector('.ct').textContent = typeof s.t === 'function' ? s.t() : s.t;
    guidePlace(true);
    AUDIO.sfx('select');
    if (s.wait) {
      ov.onclick = null;
      GD.timer = setInterval(function () {
        if (!GD || GD.cur !== s) return;
        if (s.wait()) { guideNext(); return; }
        guidePlace(false);
      }, 250);
    } else ov.onclick = function (e) { e.stopPropagation(); guideNext(); };
  }
  function guidePlace(scroll) {
    var ov = $('coach'), s = GD && GD.cur;
    if (!s) return;
    if (G.running || !$('modal').classList.contains('hidden')) { if (G.running && ov.classList.contains('live')) ov.classList.add('mini'); ov.classList.add('hidden'); return; }
    var el = guideEl(s.at) || (s.alt ? guideEl(s.alt) : null), ring = ov.querySelector('.ring'), box = ov.querySelector('.cbox');
    ov.classList.remove('hidden');
    var gv = $('gView').getBoundingClientRect(), mini = ov.querySelector('.cmini');
    if (gv.height > 0) { mini.style.left = (gv.left + 10) + 'px'; mini.style.top = (gv.bottom - 48) + 'px'; mini.style.bottom = 'auto'; }
    if (!el) { ring.style.display = 'none'; box.style.left = '50%'; box.style.top = ''; box.style.bottom = '90px'; return; }
    ring.style.display = '';
    if (scroll && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    var r = el.getBoundingClientRect(), pad = 6;
    ring.style.left = (r.left - pad) + 'px'; ring.style.top = (r.top - pad) + 'px';
    ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
    var below = r.top + r.height / 2 < window.innerHeight / 2;
    var half = Math.min(340, window.innerWidth - 32) / 2;
    box.style.left = Math.max(half + 16, Math.min(window.innerWidth - half - 16, r.left + r.width / 2)) + 'px';
    box.style.top = below ? Math.min(window.innerHeight - 160, r.bottom + 14) + 'px' : '';
    box.style.bottom = below ? '' : Math.min(window.innerHeight - 160, window.innerHeight - r.top + 14) + 'px';
  }

  // 対戦の前に：相手（2人／CPU）と、おたすけロボのレベル
  function vsSetup(v, opp) {
    var cfg = { opp: opp, cpu: (save.vsCfg && save.vsCfg.cpu) || 1, help: [0, 0] };
    function lvBtns(name, cur, max, labels) { var h = ''; for (var i = 0; i <= max; i++) h += '<button class="btn small-btn' + (cur === i ? ' primary' : '') + '" data-act="setLv" data-k="' + name + '" data-v="' + i + '">' + labels[i] + '</button>'; return h; }
    function draw() {
      var h = '<h3>⚔️ ' + esc(v.name) + '</h3><p class="small">' + esc(v.intro) + '</p>' + vsTipsHtml(v) +
        '<div class="vs-lv"><i class="pb p0">' + esc(pName(0)) + '</i>' + (opp === 'cpu' ? '' : '<i class="pb p1">' + esc(pName(1)) + '</i>') + '<button class="btn small-btn" data-act="setNames">👤 名前をかえる</button></div>' +
        (save.pr && save.pr.pr5 ? '' : '<p class="small">🔰 はじめての人がいたら、先に「2人モード」の れんしゅう をやろう。</p>');
      if (opp === 'cpu') h += '<div class="hsec"><b>🤖 CPUの強さ</b><div class="mrow">' + lvBtns('cpu', cfg.cpu, 3, ['', 'よわい', 'ふつう', 'つよい']).replace(/<button[^>]*data-v="0"[^>]*><\/button>/, '') + '</div></div>';
      h += '<div class="hsec"><b>🤖 おたすけロボ</b><p class="small">チームにCPUのロボットが1台入って手伝ってくれる。強さをかえて、ハンデにできるよ。</p>';
      [0, 1].forEach(function (p) {
        if (p === 1 && opp === 'cpu') return;
        h += '<div class="vs-lv"><i class="pb p' + p + '">' + esc(pShort(p)) + '</i>' + lvBtns('h' + p, cfg.help[p], 3, ['なし', 'Lv1', 'Lv2', 'Lv3']) + '</div>';
      });
      h += '</div><div class="mrow"><button class="btn primary" data-act="vsGo">はじめる</button><button class="btn ghost" data-act="close">やめる</button></div>';
      modal(h, { center: true });
    }
    modalActs.setLv = function (b) { var k = b.dataset.k, val = +b.dataset.v; if (k === 'cpu') cfg.cpu = val; else cfg.help[+k.slice(1)] = val; AUDIO.sfx('select'); draw(); };
    modalActs.vsGo = function () { closeModal(); save.vsCfg = { cpu: cfg.cpu }; writeSave(); vsStart(v, cfg); };
    modalActs.setNames = function () { askNames(draw, false, draw); };
    modalActs.close = closeModal;
    draw();
  }
  // おたすけロボを足したステージを作る（おたすけのタブは見せない）
  function vsCompose(v, help) {
    var st = JSON.parse(JSON.stringify(v));
    st.id = v.id; st.robots = v.robots.slice();
    [0, 1].forEach(function (tm) { if (help[tm]) st.robots.push({ t: v.helpers[tm].t, at: v.helpers[tm].at, team: tm, helper: true }); });
    var L = learned(), base = { fwd: 1, right: 1, left: 1, jump: 1, attack: 1, pick: 1, drop: 1, place: 1, dig: 1, wait: 1, rep: 1 };
    function okOp(o) { return base[o] || L.ops[o] || L.all; }
    if (Array.isArray(st.palette)) st.palette = st.palette.filter(okOp);
    else for (var k in st.palette) st.palette[k] = st.palette[k].filter(okOp);
    if (!L.ops['if'] && !L.all) delete st.conds;
    st.target = { blocks: 0, turns: 0, score: 0 };
    return st;
  }
  function vsTeamTabs(st, tm) { return SIM.tabsFor(st).filter(function (t) { var r = st.robots[t.rids && t.rids[0]]; return t.kind === 'robot' && r && r.team === tm && !r.helper; }); }
  // 対戦は1回勝負。マップは遊ぶたびに次のものにかわる（layouts があるステージ）
  function vsLayN(v) { return v.layouts ? v.layouts.length : 1; }
  function vsLay(v, li) { return (v.layouts && v.layouts[li]) || {}; }
  var VS_TALLY = {};
  function vsStart(v, cfg) {
    var st = vsCompose(v, cfg.help), ss = v.lesson ? {} : sst(v.id), proj = {};
    var li = v.layouts ? (ss.lay || 0) % vsLayN(v) : null, sk = li == null ? '' : li, lay = vsLay(v, li);
    var ta = vsTeamTabs(st, 0), tb = vsTeamTabs(st, 1);
    function fill(tabs, saved) { tabs.forEach(function (t, i) { proj[t.key] = saved && saved[i] ? saved[i] : []; }); }
    fill(ta, v.lesson ? null : ss['pA' + sk]); fill(tb, cfg.opp === 'cpu' || v.lesson ? null : ss['pB' + sk]);
    if (cfg.opp === 'cpu') { var cp = (lay.cpu || v.cpu)[cfg.cpu]; if (Array.isArray(cp)) proj[tb[0].key] = cp; else Object.keys(cp).forEach(function (k, i) { if (tb[i]) proj[tb[i].key] = cp[k]; }); }
    st.robots.forEach(function (r, i) { if (r.helper) proj['r' + i] = (lay.helperProg || v.helperProg)[cfg.help[r.team]]; });
    var vs = { lesson: !!v.lesson, base: v, cfg: cfg, layout: li, sk: sk, side: 0, phase: 'A', cur: [0, 0], proj: proj, done: false };
    log({ e: 'vs', s: v.id, opp: cfg.opp, cpu: cfg.cpu, h: cfg.help, lay: li });
    openStage(st, { vs: vs });
  }
  function vsMapName() { var v = G.vs.base; return v.layouts && G.vs.layout != null ? 'マップ' + (G.vs.layout + 1) + '/' + vsLayN(v) : ''; }
  function vsOpened() {
    var st = G.st;
    $('gName').innerHTML = '⚔️ ' + esc(st.name) + '<small>対戦' + (vsMapName() ? '　' + vsMapName() : '') + '</small>';
    vsSide(0, true);
    renderGoals(); setRunUI(false);
    AUDIO.playBgm(chapterOf(st).skin);
    vsCover('<b style="color:' + P_COL[0] + '">' + esc(pName(0)) + '</b>の番', G.vs.cfg.opp === 'cpu' ? '🔵のロボットのプログラムを作ろう。できたら「✅ できた！」をおしてね。' : (esc(pName(1)) + 'は見ないでね。🔵のロボットのプログラムを作って、「✅ できた！」をおそう。'), G.vs.lesson ? function () { guideStart(vsGuide(0)); } : null);
  }
  // いま作っている人のタブだけを見せる
  function vsSide(side, quiet) {
    G.vs.side = side;
    G.tabs = side === 'all' ? SIM.tabsFor(G.st).filter(function (t) { var r = G.st.robots[t.rids && t.rids[0]]; return t.kind === 'robot' && r && !r.helper; }) : vsTeamTabs(G.st, side);
    G.tab = G.tabs[0].key; G.prog = G.proj[G.tab]; G.sel = { p: null, b: null, i: G.prog.length }; G.selBy = {};
    G.undo = []; G.redo = []; G.cur = projSpecStr();
    renderTabs(); renderPalette(); renderProg();
    if (side !== 'all') VIEW.setFocus(G.tabs[0].rids[0]);
  }
  function vsCover(title, text, act) {
    $('scGame').classList.add('vshide');
    modalActs.cover = function () { closeModal(); $('scGame').classList.remove('vshide'); if (act) act(); };
    modal('<div class="vs-cover"><h3>' + title + '</h3><p>' + text + '</p><button class="btn primary" data-act="cover">OK</button></div>', { center: true });
  }
  function vsDone() {
    var vs = G.vs, ss = vs.lesson ? {} : sst(vs.base.id);
    function keep(tm) { return vsTeamTabs(G.st, tm).map(function (t) { return SIM.projectSpec(G.proj)[t.key] || []; }); }
    guideEnd();
    if (vs.phase === 'A') {
      if (!vs.lesson) { ss['pA' + vs.sk] = keep(0); writeSave(); }
      if (vs.cfg.opp === 'cpu') { vs.phase = 'ready'; vsRun(); return; }
      vs.phase = 'B';
      vsCover('<b style="color:' + P_COL[1] + '">' + esc(pName(1)) + '</b>の番', esc(pName(0)) + 'は見ないでね。🔴のロボットのプログラムを作って、「✅ できた！」をおそう。', function () { vsSide(1); setRunUI(false); if (vs.lesson) guideStart(vsGuide(1)); });
      return;
    }
    if (vs.phase === 'B') {
      if (!vs.lesson) { ss['pB' + vs.sk] = keep(1); writeSave(); }
      vs.phase = 'ready';
      vsCover('じゅんびOK！', '2人とも画面を見てね。スタート！', vsRun);
    }
  }
  function vsRun() {
    vsSide('all', true);
    hideBubble();
    G.vs.cur = [0, 0];
    if (startRun(false)) playNext();
  }
  function vsChip() {
    var c = G.vs.cur || [0, 0], showSc = G.st.vs !== 'race';
    return '<span class="chip vs"><i class="pb p0">' + esc(pShort(0)) + '</i>' + (showSc ? '<b>' + c[0] + ' : ' + c[1] + '</b>' : '<b>VS</b>') + '<i class="pb p1">' + esc(G.vs.cfg.opp === 'cpu' ? 'CPU' : pShort(1)) + '</i></span>' + (vsMapName() ? '<span class="chip">' + vsMapName() + '</span>' : '');
  }
  function vsWinName(w) { return w < 0 ? '引き分け' : w === 1 && G.vs.cfg.opp === 'cpu' ? 'CPUの勝ち' : pName(w) + 'の勝ち！'; }
  function vsTallyKey() { var c = G.vs.cfg; return G.vs.base.id + ':' + c.opp + (c.opp === 'cpu' ? c.cpu : '') + ':' + (save.pn || []).join('/'); }
  function vsResult(res) {
    var vs = G.vs, v = vs.base;
    if (!vs.done) {
      vs.done = true; vs.res = res.vs || { winner: -1, score: [0, 0] };
      var t = VS_TALLY[vsTallyKey()] = VS_TALLY[vsTallyKey()] || [0, 0, 0];
      t[vs.res.winner < 0 ? 2 : vs.res.winner]++;
      if (vs.lesson) { save.pr = save.pr || {}; save.pr[v.id] = 1; }
      else { var ss = sst(v.id); ss.w = (ss.w || 0) + 1; if (v.layouts) ss.lay = (vs.layout + 1) % vsLayN(v); }
      writeSave();
      log({ e: 'vsEnd', s: v.id, opp: vs.cfg.opp, cpu: vs.cfg.cpu, h: vs.cfg.help, lay: vs.layout, win: vs.res.winner, sc: vs.res.score, t: vs.res.turns });
      renderGoals();
      AUDIO.sfx(vs.res.winner < 0 ? 'sw' : 'clear');
      if (vs.res.winner >= 0) VIEW.celebrate();
    }
    var r = vs.res, tl = VS_TALLY[vsTallyKey()], nGames = tl[0] + tl[1] + tl[2];
    var sc = G.st.vs === 'race' ? '' : '<p style="text-align:center;font-size:18px">とくてん　<b style="color:' + P_COL[0] + '">' + r.score[0] + '</b> : <b style="color:' + P_COL[1] + '">' + r.score[1] + '</b></p>';
    modalActs.vsShow = vsShowProgs;
    modalActs.again = function () { closeModal(); var cfg = vs.cfg; leaveStage(); vsStart(v, cfg); };
    modalActs.toParty = function () { closeModal(); leaveStage(); showParty(); };
    modalActs.close = closeModal;
    modal('<h3>' + (r.winner >= 0 ? '🏆 <span style="color:' + P_COL[r.winner] + '">' + esc(vsWinName(r.winner)) + '</span>' : '引き分け') + '</h3>' + sc +
      (nGames > 1 ? '<p class="small" style="text-align:center">今日の成績　<b style="color:' + P_COL[0] + '">' + esc(pShort(0)) + ' ' + tl[0] + '勝</b>　<b style="color:' + P_COL[1] + '">' + esc(pShort(1)) + ' ' + tl[1] + '勝</b>' + (tl[2] ? '　引き分け ' + tl[2] : '') + '</p>' : '') +
      (vs.lesson ? '<div class="hsec"><b>💡 おぼえておこう</b><ul class="help"><li>2台は同時に動く。同じマスに同時に入ろうとすると、ぶつかって、どちらも止まる</li><li>前にいる相手に「こうげき」を当てると、3ターンしびれて止まる（レースと雪合戦だけ）</li><li>「👀 プログラムを見せ合う」で相手のやり方を見てみよう</li></ul></div><p style="text-align:center;background:#1d3a2a;border-radius:12px;padding:8px">🎉 れんしゅう おわり！<br>本番の対戦や協力で遊ぼう</p>' : '') +
      '<div class="mrow"><button class="btn" data-act="vsShow">👀 プログラムを見せ合う</button>' +
      (vs.lesson ? '<button class="btn primary" data-act="toParty">2人モードへ</button><button class="btn" data-act="again">もう一度</button>'
        : '<button class="btn primary" data-act="again">もう一度' + (v.layouts ? '（次のマップ）' : '') + '</button><button class="btn" data-act="toParty">2人モードへ</button>') + '</div>', { center: true });
  }
  function vsShowProgs() {
    var h = '<h3>👀 2人のプログラム</h3>';
    [0, 1].forEach(function (tm) {
      h += '<div class="hsec"><b style="color:' + P_COL[tm] + '">' + esc(tm === 1 && G.vs.cfg.opp === 'cpu' ? 'CPU' : pName(tm)) + '</b>';
      vsTeamTabs(G.st, tm).forEach(function (t) { h += '<pre class="code">' + esc(tabLabel(t)) + '\n' + esc(G.proj[t.key].length ? progText(G.proj[t.key]) : '（からっぽ）') + '</pre>'; });
      h += '</div>';
    });
    modalActs.back = function () { closeModal(); vsResult(); };
    modal(h + '<div class="mrow"><button class="btn primary" data-act="back">もどる</button></div>');
  }
  function openVsHelp() {
    var st = G.st;
    modalActs.close = closeModal;
    modal('<h3>📖 ' + esc(st.name) + 'のルール</h3><p>' + esc(st.intro) + '</p>' + vsTipsHtml(st) + '<div class="hsec"><b>⚔️ 対戦のルール</b><ul class="help">' +
      '<li>2台は同時に動く。同じマスに入ろうとしたら、どちらも止まる</li>' +
      '<li>同じターンでは、先に「こうげき」など、そのあとで「進む」</li>' +
      (st.hitRobots ? '<li>相手のロボットにこうげきが当たると、3ターンしびれて止まる。しびれているあいだと、なおってから2ターンは、もうしびれない</li>' : '<li>こうげきはロボットに当たらない（ロボットが立つと止まる）</li>') +
      '<li>落ちたり、マップの外に出たりしたロボットは、リタイア</li>' +
      '<li>勝負は1回。「もう一度」で、また遊べる' + (G.vs.base.layouts ? '（遊ぶたびにマップがかわる。全' + vsLayN(G.vs.base) + 'こ）' : '') + '</li></ul></div>' +
      '<div class="mrow"><button class="btn" data-act="close">とじる</button></div>');
  }

  /* ---------- じっせんモード（広いマップ・ポイント・ランキング） ---------- */
  var LS_AR = 'robocode_arena';
  var arRank = (function () { try { var o = JSON.parse(localStorage.getItem(LS_AR) || '{}'); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) {} return {}; })();
  function writeRank() { try { localStorage.setItem(LS_AR, JSON.stringify(arRank)); } catch (e) {} }
  function rankOf(id) { return Array.isArray(arRank[id]) ? arRank[id].filter(function (r) { return isObj(r) && typeof r.s === 'number'; }) : []; }
  function arenaOpen(a) { return true; } // v1.4から全部最初から遊べる
  function arenaRec(a) { return passed(a.unlock) || !!(save.st[a.id] && save.st[a.id].c); } // おすすめの順番
  function arenaModeRec() { return arenaRec(ARENAS[0]); }
  function unlockText(a) { var s = BY_ID[a.unlock]; return s ? s.ch + '章が終わってからがおすすめ' : ''; }
  var MISSION = { goal: 'ゴールへ行く', coins: 'コインを全部集める', enemies: '敵を全部たおす', cargo: '荷物を全部、印まで運ぶ', rocks: 'クリスタルを全部こわす' };
  function missionText(st) { return st.clear.map(function (c) { return c === 'defend' ? (st.waves ? 'きょてんを' + st.waves.length + 'つのウェーブから守る（敵が入ったら負け）' : 'きょてんを' + st.defend[2] + 'ターン守る（敵が入ったら負け）') : c === 'sorted' ? 'はこを並べる' : MISSION[c] || c; }).join('・'); }
  function missionShort(st) { var c = st.clear[0]; return c === 'defend' ? (st.waves ? 'きょてんを守る' : st.defend[2] + 'ターン守る') : c === 'goal' ? 'ゴールへ' : c === 'coins' ? 'コイン全部' : c === 'enemies' ? '敵を全部' : c === 'cargo' ? '荷物を運ぶ' : ''; }
  // 持ち物式：のりきったラウンドで使ったブロックは手元にある。足りない分だけ払う
  function arOwned() { return SIM.ownedOps(G.st, G.rounds || []); }
  function arCost() { return SIM.extraCost(G.st, arOwned(), G.proj); }
  function arBasePts() { var bs = arenaBase(); return bs ? bs.pts : G.st.points; }
  function arPts() {
    if (G.dirty && G.records && G.idx > 0) { var r = G.records[G.idx - 1]; if (r.pts != null) return r.pts; }
    return arBasePts() - arCost();
  }
  function roundsOf(st) { return st.waves ? st.waves.length : (st.rounds || 1); }
  var EN_NAME = { normal: 'ふつうの敵', swarm: 'ちびっこ', sapper: '工兵', chaser: '追いかけ', armor: 'てっかめん', fly: '空飛ぶ敵' }; // ずかんの名前にそろえる
  // 次のウェーブの敵：どこから・何が・いくつ
  function wavePreview(st, i) {
    if (!st.waves || !st.waves[i]) return '';
    var w0 = SIM.load(st), by = {}, order = [];
    st.waves[i].spawns.forEach(function (sp) {
      var side = sp[1] === w0.W - 1 ? '右' : sp[1] === 0 ? '左' : sp[2] === 0 ? '上' : sp[2] === w0.D - 1 ? '下' : 'まん中';
      var t = sp[3] || 'normal', def = SIM.ENEMY[t] || SIM.ENEMY.normal, nm = (EN_NAME[t] || t) + (sp[4] && sp[4] > def.hp ? '(かたい)' : '');
      if (!by[side]) { by[side] = {}; order.push(side); }
      by[side][nm] = (by[side][nm] || 0) + 1;
    });
    return order.map(function (sd) { return sd + 'から ' + Object.keys(by[sd]).map(function (k) { return k + '×' + by[sd][k]; }).join('・'); }).join('、');
  }
  function roundWord(st) { return st.waves ? 'ウェーブ' : '出発'; }
  function arRestart() {
    modalActs.rsYes = function () {
      closeModal(); G.rounds = []; G.base = null; sst(skey(G.st)).rounds = []; writeSave();
      hideBubble(); resetWorld(); renderGoals(); renderProg(); toast('最初からやり直すよ');
    };
    modalActs.close = closeModal;
    modal('<h3>⏮ 最初から</h3><p>' + roundWord(G.st) + '1からやり直す？ 今のプログラムはそのまま残るよ。</p><div class="mrow"><button class="btn primary" data-act="rsYes">最初から</button><button class="btn ghost" data-act="close">やめる</button></div>', { center: true });
  }
  function nick() { return save.nick || 'ななし'; }
  // 章ごとに、その章のあとがおすすめのじっせんステージを見せる
  function arenaStrip(c) {
    if (c.extra) return '';
    var a = ARENAS.filter(function (x) { return BY_ID[x.unlock] && BY_ID[x.unlock].ch === c.ch; })[0];
    if (!a) return '';
    var open = arenaRec(a), nm = 'じっせん' + (a.aindex + 1) + '「' + esc(a.name) + '」';
    return '<button class="ar-strip' + (open ? ' open' : '') + '" data-arena="1">⚔️ ' + (open ? nm + 'で遊ぼう' : 'この章が終わったら、' + nm + 'がおすすめ') + '</button>';
  }
  function arenaCardHtml() {
    var open = arenaModeRec(), n = ARENAS.length;
    return '<button class="chap arena-entry" data-arena="1"><b>⚔️ じっせんモード</b>' +
      '<span>広いマップで、答えはいくつも。ポイントでスコアをきそおう（' + n + 'ステージ）' + (open ? '' : '。3章のあとがおすすめ') + '</span><i>▶</i></button>';
  }
  // じっせん一覧：小さいカードを2列にならべる（くわしい説明は、ステージを開いてから見られる）
  function showArena() {
    show('scArena');
    VIEW.stopTitle();
    AUDIO.playBgm('title');
    var h = '<div class="ar-head">広いマップで、答えはいくつもある。のこったポイントがスコア。<span class="small">ランキングはこのタブレット・スマホの中だけ。</span></div><div class="ar-grid">';
    ARENAS.forEach(function (a) {
      var open = arenaRec(a), rk = rankOf(a.id), robots = SIM.robotsOf(a).map(function (r) { return ROBOT_ICO[r.t]; }).join(''), ss = save.st[a.id] || {};
      h += '<div class="ar-card ar-mini' + (open ? '' : ' soon') + (ss.c ? ' done' : '') + '">' +
        '<div class="ar-top"><span class="ar-no">' + (a.aindex + 1) + '</span><h3>' + esc(a.name) + '</h3></div>' +
        '<div class="ar-meta">' + esc(missionText(a)) + '</div>' +
        '<div class="ar-sub">' + robots + (roundsOf(a) > 1 ? '　' + (a.waves ? 'ウェーブ' + a.waves.length : roundsOf(a) + '回まで出発できる') : '') + '</div>' +
        '<div class="ar-best">' + (rk.length ? '1位 <b>' + rk[0].s + '点</b>' : 'まだ記録なし') + '<span class="small">　めやす ' + a.target.score + '点</span>' + (open ? '' : '<br><span class="small soon-t">' + esc(unlockText(a)) + '</span>') + '</div>' +
        '<div class="ar-row"><button class="btn primary" data-play="' + a.id + '">▶ あそぶ</button><button class="btn" data-rank="' + a.id + '" aria-label="ランキング">🏆</button></div>' +
        '</div>';
    });
    $('aList').innerHTML = h + '</div>';
  }
  $('aList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-play]');
    if (b) {
      AUDIO.sfx('tap'); var a = AR_ID[b.dataset.play];
      if (arenaRec(a)) openStage(a); else earlyOk(a.id, esc(unlockText(a)) + '。', function () { openStage(a); });
      return;
    }
    var r = e.target.closest('[data-rank]');
    if (r) { openRanking(AR_ID[r.dataset.rank]); return; }
  });
  $('aBack').addEventListener('click', function () { AUDIO.sfx('tap'); if (G.arenaFrom === 'solo') showSolo(); else showSelect(); });
  $('aRule').addEventListener('click', function () { openArenaHelp(false); });
  $('aNick').addEventListener('click', function () { askNick(function () { showArena(); }); });
  function askNick(done) {
    modalActs.nickOk = function () {
      var v = ($('nickIn').value || '').replace(/[<>&"]/g, '').trim().slice(0, 10);
      save.nick = v; writeSave(); closeModal(); toast(v ? '「' + v + '」にしたよ' : '名前を消したよ'); if (done) done();
    };
    modalActs.close = closeModal;
    modal('<h3>👤 ランキングの名前</h3><p class="small">ニックネームを入れよう（10文字まで）。本当の名前は入れないでね。</p><input id="nickIn" class="nick" maxlength="10" value="' + esc(save.nick || '') + '" placeholder="ニックネーム"><div class="mrow"><button class="btn primary" data-act="nickOk">きめる</button><button class="btn ghost" data-act="close">やめる</button></div>', { center: true });
    setTimeout(function () { var i = $('nickIn'); if (i) i.focus(); }, 50);
  }
  function rankKey(a) { return a.id + (G.coop && !a.coop ? '_2p' : ''); }
  function rankTable(a, mark) {
    var rk = rankOf(rankKey(a));
    if (!rk.length) return '<p class="small">まだ記録がないよ。ミッションをクリアするとのる。</p>';
    return '<table class="rank"><tr><th></th><th>名前</th><th>スコア</th><th>コスト</th><th>かせぎ</th><th>ターン</th></tr>' + rk.map(function (r, i) {
      return '<tr' + (i === mark ? ' class="me"' : '') + '><td>' + ['🥇', '🥈', '🥉', '4', '5'][i] + '</td><td>' + esc(r.n) + '</td><td><b>' + r.s + '</b></td><td>' + r.sp + '</td><td>' + r.e + '</td><td>' + r.t + '</td></tr>';
    }).join('') + '</table>';
  }
  function openRanking(a) {
    AUDIO.sfx('tap');
    var rk = rankOf(a.id);
    modalActs.close = closeModal;
    modalActs.rkLoad = function (b) {
      var r = rankOf(a.id)[+b.dataset.i]; if (!r || !r.p) return;
      var ps = Array.isArray(r.p) ? r.p : [r.p], s0 = sst(a.id);
      s0.last = ps[ps.length - 1]; s0.rounds = ps.slice(0, -1);
      closeModal(); writeSave(); openStage(a); toast(r.n + 'さんのプログラムを読みこんだよ' + (ps.length > 1 ? '（' + ps.length + '回分）' : ''));
    };
    modal('<h3>🏆 ' + esc(a.name) + '</h3>' + rankTable(a, -1) +
      (rk.some(function (r) { return r.p; }) ? '<div class="mrow">' + rk.map(function (r, i) { return r.p ? '<button class="btn small-btn" data-act="rkLoad" data-i="' + i + '">' + ['🥇', '🥈', '🥉', '4位', '5位'][i] + 'のプログラム</button>' : ''; }).join('') + '</div><p class="small">プログラムを読みこむと、今のプログラムと入れかわるよ。</p>' : '') +
      '<p class="small">スコア＝のこったポイント。コスト＝プログラムとタレット・ブロックに使ったポイント。ランキングはこのタブレット・スマホの中だけ。</p><div class="mrow"><button class="btn" data-act="close">とじる</button></div>', { center: true });
  }
  function costLine(st) {
    var pal = allPal(st), one = [], three = [];
    pal.forEach(function (op) { var d = OPDEF[op]; if (!d) return; var c = SIM.COST[op] || 1, t = d.label.replace(/[〜…]/g, ''); if (c === 1) { if (one.indexOf(t) < 0) one.push(t); } else if (three.indexOf(t) < 0) three.push(t + '（' + c + '）'); });
    return [one.length ? one.join('・') + '：1' : '', three.join('・')].filter(Boolean).join('　');
  }
  function openArenaHelp(debug) {
    AUDIO.sfx('tap');
    var st = G.st || ARENAS[0], inGame = screen === 'scGame' && st.arena;
    var h = '<h3>📖 じっせんモードのルール</h3>';
    if (debug && inGame) {
      var an = analyze();
      if (an.status !== 'clear') h += '<div class="hsec"><b>しらべ方</b>' + debugHtml(an) + '<p class="small">じっせんモードには答えのヒントはないよ。答えはいくつもあるので、自分のやり方を見つけよう。</p></div>';
    }
    h += '<div class="hsec"><b>🪙 ポイント</b><ul class="help"><li>はじめに持ち点がある。動かす前に、プログラムのコストを引く</li><li>ブロック1こごとにコストがある。「くり返す」や「もし」は、中に何こ入れても同じ</li><li>ブロックは持ち物。一度買ったブロックは手元に残る。次のウェーブ（出発）では、持っている数より多く使う分だけポイントがへる</li>' + (inGame ? '<li>このステージ：' + esc(costLine(st)) + '</li>' : '') + '<li>「前に進む 5」のように数を大きくしても、コストは同じ</li></ul></div>' +
      '<div class="hsec"><b>✨ ふえる</b><ul class="help"><li>コイン：3（大きいコインは数がかいてある）</li><li>敵をたおす：ふつう 5、ちびっこ 2、工兵 6</li><li>岩・クリスタルをこわす：3</li></ul></div>' +
      '<div class="hsec"><b>🗼 タレット・ブロック</b><ul class="help"><li>運ぶロボがタレット置き場の前で「持つ」と、タレットを受け取る（5ポイント）。「下ろす」で置く</li><li>タレットは、まわり2マス（ななめも）の一番近い敵を毎ターンうつ（2ダメージ）</li><li>「🗼タレット」のタブがあるステージでは、タレットの動きをプログラムできる。向きをかえて、前の5マス先までうてる（3ダメージ）</li><li>ブロックを買えるステージでは、置けるブロックがなくなると1こ1ポイントで買って置く</li><li>ポイントが足りないと受け取れない（とばして続ける）</li></ul></div>' +
      '<div class="hsec"><b>⛏ 工兵</b><ul class="help"><li>土や草のかべ、置いたブロックをこわして近道してくる。石とタレットはこわせない</li></ul></div>' +
      '<div class="hsec"><b>🔁 ウェーブ・出発</b><ul class="help"><li>敵は何回かのウェーブで来る。ウェーブのあいだに、プログラムを書きかえられる（置いたタレットやロボットの場所はそのまま）</li><li>次のウェーブの敵がどこから来るかは、前もって見られる</li><li>失敗したら、そのウェーブの始めからやり直せる。「⏮ 最初から」で全部やり直せる</li><li>ウェーブのないステージでも、決まった回数まで出発できる。前に止まったところから続ける</li></ul></div>' +
      '<div class="hsec"><b>🏆 スコア</b><ul class="help"><li>ミッションをクリアしたときに、のこったポイントがスコア</li><li>ステージごとにベスト5がランキングにのる（このタブレット・スマホの中だけ）</li></ul></div>' +
      '<div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
    modalActs.close = closeModal;
    modal(h);
  }
  // ラウンド（ウェーブ）をのりきった：このプログラムを残して、次のラウンドへ
  function arenaRoundEnd(res) {
    var st = G.st, ss = sst(skey(st));
    G.rounds.push(SIM.projectSpec(G.proj)); ss.rounds = G.rounds.slice(); writeSave();
    G.base = null; G.dirty = false;
    log({ e: 'arena', s: st.id, r: 'round', rd: G.rounds.length, sc: res.arena && res.arena.final, prog: projText() });
    AUDIO.sfx('sw');
    renderInfo(VIEW.getRobotPos().y, lastInv(0), null); renderGoals(); renderProg();
    var k = G.rounds.length, nx = st.waves ? wavePreview(st, k) : '';
    showBubble('🎉 <b>' + roundWord(st) + k + (st.waves ? 'をのりきった！' : 'おわり') + '</b>　🪙 ' + arBasePts() + '<br>' +
      (nx ? '🌊 次の' + roundWord(st) + (k + 1) + '：' + esc(nx) + '<br>' : '') +
      'プログラムを書きかえて、▶ で' + roundWord(st) + (k + 1) + 'へ。今のプログラムで使ったブロックは手元に残っているので、もう一度使ってもポイントはへらないよ。', 'info', [{ t: 'OK', act: 'close' }]);
  }
  function arenaClear(res) {
    var st = G.st, a = res.arena || {}, ss = sst(skey(st));
    var first = !ss.c, prevBest = ss.hs;
    ss.c = 1; if (ss.hs == null || a.final > ss.hs) ss.hs = a.final;
    var e = { n: nick(), s: a.final, c: a.cost, sp: a.spent, e: a.earned, t: res.turns, d: Date.now(), p: G.rounds.concat([SIM.projectSpec(G.proj)]) };
    ss.rounds = []; G.rounds = []; G.base = null;
    if (G.coop) e.n = pName(0) + '＆' + pName(1);
    var rk = rankKey(st), L = rankOf(rk).concat([e]);
    L.sort(function (x, y) { return y.s - x.s || x.t - y.t || x.d - y.d; });
    var pos = L.indexOf(e); arRank[rk] = L.slice(0, 5); writeRank();
    writeSave();
    log({ e: 'arena', s: st.id, r: 'clear', sc: a.final, co: a.cost, sp: a.spent, ea: a.earned, tu: res.turns, b: res.blocks, prog: projText() });
    AUDIO.sfx('clear');
    var arTok = G.tok;
    VIEW.celebrate().then(function () { if (arTok !== G.tok || screen !== 'scGame') return; setTimeout(function () { showArenaResult(res, pos < 5 ? pos : -1, first, prevBest); }, 250); });
  }
  function showArenaResult(res, pos, first, prevBest) {
    var st = G.st, a = res.arena;
    var other = a.spent - a.cost;
    var h = '<h3>🎉 ミッションクリア！</h3>' +
      '<div class="ar-score"><span>スコア</span><b>' + a.final + '</b><span>点</span></div>' +
      (a.final > st.target.score ? '<p class="ar-good">🎯 めやす（' + st.target.score + '点）をこえた！</p>' : a.final === st.target.score ? '<p class="ar-good">🎯 めやす（' + st.target.score + '点）に、とどいた！</p>' : '<p class="small" style="text-align:center">🎯 めやす ' + st.target.score + '点</p>') +
      (prevBest != null && a.final > prevBest ? '<p class="ar-good">自己ベスト こうしん！（前は' + prevBest + '点）</p>' : '') +
      '<table class="ar-calc"><tr><td>はじめの持ち点</td><td>' + a.start + '</td></tr>' +
      '<tr><td>－ プログラムのコスト</td><td>' + a.cost + '</td></tr>' +
      (other ? '<tr><td>－ タレット・ブロック</td><td>' + other + '</td></tr>' : '') +
      '<tr><td>＋ かせいだ' + (a.coins || a.kills || a.broke ? '（' + [a.coins ? 'コイン' + a.coins : '', a.kills ? '敵' + a.kills : '', a.broke ? '岩' + a.broke : ''].filter(Boolean).join('・') + '）' : '') + '</td><td>' + a.earned + '</td></tr>' +
      '<tr class="sum"><td>＝ のこったポイント</td><td>' + a.final + '</td></tr></table>' +
      '<div class="hsec"><b>🏆 ランキング（このタブレット・スマホの中' + (G.coop ? '・2人で' : '') + '）</b>' + (pos >= 0 ? '<p class="ar-good">' + (pos + 1) + '位に入った！</p>' : '') + rankTable(st, pos) +
      (pos >= 0 && !G.coop ? '<div class="mrow" style="align-items:center"><input id="rkName" class="nick" maxlength="10" value="' + esc(save.nick || '') + '" placeholder="ニックネーム"><button class="btn small-btn" data-act="rkName">名前をかえる</button></div>' : '') + '</div>' +
      '<p class="small">コストを少なくしたり、コインや敵でかせいだりすると、スコアが上がるよ。</p>' +
      '<div class="mrow"><button class="btn primary" data-act="close">もう一度</button><button class="btn" data-act="arList">' + (G.coop ? '2人モードへ' : 'じっせん一覧') + '</button></div>';
    modalActs.close = closeModal;
    modalActs.arList = function () { var co = G.coop; closeModal(); leaveStage(); if (co) showParty(); else showArena(); };
    modalActs.rkName = function () {
      var v = ($('rkName').value || '').replace(/[<>&"]/g, '').trim().slice(0, 10);
      save.nick = v; writeSave();
      var r = rankOf(st.id)[pos]; if (r) { r.n = v || 'ななし'; writeRank(); }
      toast('名前を「' + (v || 'ななし') + '」にしたよ');
      var tb = $('mbox').querySelector('table.rank'); if (tb) tb.outerHTML = rankTable(st, pos);
    };
    modal(h, { center: true });
  }

  /* ---------- ヒント ---------- */
  function modelText(hide) {
    var proj = SIM.normProject(G.st, G.st.model);
    return G.tabs.filter(function (t) { return proj[t.key].length; }).map(function (t) {
      return (G.tabs.length > 1 ? '【' + tabLabel(t) + '】\n' : '') + progText(proj[t.key], hide);
    }).join('\n\n');
  }
  // ヒント1：模範解答で使うブロック（パレットと同じ名前で出す）
  function hintBlocks(st) {
    var proj = SIM.normProject(st, st.model), seen = {}, out = [];
    function add(key, cls, ico, label) { if (!seen[key]) { seen[key] = 1; out.push({ cls: cls, ico: ico, label: label }); } }
    function walk(list) {
      list.forEach(function (n) {
        if (n.op === 'if' && n.els) add('ifelse', 'if', OPDEF.ifelse.ico, OPDEF.ifelse.label);
        else if (n.op === 'call') { var fd = funcDef(n.f); add('call:' + n.f, 'call', '📦', n.f + (fd && fd.params && fd.params.length ? '（' + fd.params.join(',') + '）' : '') + ' を使う'); }
        else if (OPDEF[n.op]) add(n.op, n.op, OPDEF[n.op].ico, OPDEF[n.op].label + (OPDEF[n.op].where ? '［前］' : ''));
        if (n.body) walk(n.body);
        if (n.els) walk(n.els);
      });
    }
    G.tabs.forEach(function (t) { walk(proj[t.key] || []); });
    return out;
  }
  /* ---------- 使い方を1つずつ教える（そのボタンを光らせて説明する。1回だけ） ---------- */
  var TEACH = {
    '1-1': [['#gProg select', '数のところをタップすると、数を選べるよ。', 'num'], ['#bRun', '「▶ 実行」でロボットが動く。', 'run']],
    '1-2': [['#gPalette', '下のブロックをタップすると、プログラムの「▶ ここに入る」に入るよ。', 'pal']],
    '1-3': [['#bStep', '「1ターン」をおすと、1つずつ動く。どこでまちがえたか見つけるときに使おう。', 'step'], ['#bReset', '⟲ で最初の場所にもどる。', 'reset']],
    '1-4': [['#gProg .blk', 'ブロックをタップすると、「消す」「動かす」などのメニューが出るよ。', 'menu'], ['#vRotL', 'このボタンか、マップを指でなぞるとカメラが回る。2本の指で広げると大きく見えるよ。', 'cam']],
    '1-5': [['#gProg', 'ブロックは、横に少し引くか長おしするとつかめる。好きな場所へ動かそう。下の置き場から上へ引き出しても入れられるよ。', 'drag']],
    '1-6': [['#gGoals', '◆短い はブロックの数、⚡速い はターンの数が、めやす以下のときにもらえるバッジ。', 'badge']],
    '2-1': [['#pUndo', 'まちがえたら ↶ で元にもどせる。↷ でやりなおし。', 'undo'], ['#bSpeed', 'ここをおすと、動く速さをかえられる。', 'speed']],
    '2-2': [['#pRange', '⬚ で最初と最後のブロックをえらぶと、まとめて「くり返す」で囲めるよ。', 'range']],
    '2-4': [['#gSplit', 'このつまみを上下に動かすと、マップとプログラムの大きさをかえられる。タップでも切りかわるよ。', 'split']],
    '3-1': [['#gTabs', '上のタブで、ロボットのプログラムと「⚡ビーム」のプログラムを切りかえる。', 'tabs']],
    'n3a': [['#gTabs', 'ロボットが2台。タブをタップして、それぞれのプログラムを作ろう。', 'tabs2']],
    'n5a': [['#gInfo .pats', 'パターンの番号をタップすると、ちがうパターンの地図を見られるよ。', 'pats']],
    arena: [['#gGoals', '「のこり」は、持ち点からプログラムのコストを引いた数。ブロックを入れるとへる。', 'ar_pts'], ['#gPalette .costb', 'ブロックの右上の数がコスト。「くり返す」は中に何こ入れても3だよ。', 'ar_cost'], ['#gInfo .pts', '動いているあいだのポイント。コインや敵でふえる。最後にのこったポイントがスコア。', 'ar_run'], ['#gTabs .k-turret', '🗼タレットのタブ：置いたタレットが、それぞれこのプログラムで動く。向きをかえて、前の敵をうてる。', 'ar_tp']]
  };
  function coachFor(st) {
    var extra = [];
    if (st.defend) extra.push(['#gView', '名札のついた小さなとりでが「きょてん」。敵がここに入ったら負け。敵が来る前にたおして、ここを守ろう。', 'base']);
    if (st.h && (st.h.length >= 7 || st.h[0].length >= 7)) extra.push(['#gView', 'マップのマスをタップすると、ロボットから「前へ何マス・右へ何マス」かと、そのマスが何かを教えてくれるよ。数えるときに使おう。', 'tapcell']);
    var list = extra.concat(TEACH[st.arena ? 'arena' : st.id] || []).filter(function (c) { return !save.seen['t_' + c[2]]; });
    coach(list);
  }
  function coach(list) {
    var ov = $('coach');
    function shown(sel) { var e = document.querySelector(sel); if (!e) return false; var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; }
    while (list.length && !shown(list[0][0])) list.shift();
    if (!list.length) { ov.classList.add('hidden'); return; }
    var c = list.shift(), el = document.querySelector(c[0]);
    save.seen['t_' + c[2]] = 1; writeSave();
    if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    var r = el.getBoundingClientRect(), pad = 6, ring = ov.querySelector('.ring'), box = ov.querySelector('.cbox');
    ring.style.left = (r.left - pad) + 'px'; ring.style.top = (r.top - pad) + 'px';
    ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
    box.querySelector('.ct').textContent = c[1];
    ov.classList.remove('hidden');
    var below = r.top + r.height / 2 < window.innerHeight / 2;
    var half = Math.min(340, window.innerWidth - 32) / 2;
    box.style.left = Math.max(half + 16, Math.min(window.innerWidth - half - 16, r.left + r.width / 2)) + 'px';
    box.style.top = below ? Math.min(window.innerHeight - 160, r.bottom + 14) + 'px' : '';
    box.style.bottom = below ? '' : Math.min(window.innerHeight - 160, window.innerHeight - r.top + 14) + 'px';
    AUDIO.sfx('select');
    ov.onclick = function (e) { e.stopPropagation(); coach(list); };
  }

  /* ---------- あそびかた ---------- */
  function openHelp() {
    AUDIO.sfx('tap');
    var S = [
      ['🧩 プログラムを作る', ['下のブロックをタップすると「▶ ここに入る」に入る', 'ブロックは横に少し引くか長おしでつかんで、好きな場所へ動かせる。下の置き場から上へ引き出しても入れられる', 'つかんだブロックを下の置き場へ持っていくと消える', 'ブロックをタップするとメニュー：動かす・消す・上へ下へ・くり返しで囲む など', '数や条件のところをタップして選ぶ', '⬚ で何個かまとめてえらび、囲む・消す', '↶ 元にもどす　↷ やりなおす']],
      ['▶ 動かす', ['▶ 実行：最後まで動かす', '1ターン：1つずつ動かす（まちがいを見つけるとき）', '×1〜×4：動く速さ', '⟲：最初の場所にもどす']],
      ['👀 見る', ['マップを指でなぞると回る。2本の指で広げると大きくなる', '↻ でカメラを回す。✂ でブロックを切って中を見る', 'マップとプログラムの間のつまみを上下に動かすと、大きさがかわる', 'パターンがあるステージは、左上の番号で地図を見くらべられる']],
      ['💡 動いているときに光るもの', ['白：今動いた命令', '✓（緑）：合った条件　✗（灰色）：合わなかった条件', '「3/16回目」：くり返しの何回目か', '黄色の？：できなかった命令（とばして続ける）', '赤：そこで止まった命令']],
      ['🏅 バッジ', ['✓クリア：ゴールなどの目的をはたす', '◆短い：ブロックの数がめやす以下', '⚡速い：ターンの数がめやす以下', 'できなかった命令があると、◆と⚡はもらえない']],
      ['💡 こまったら', ['ヒントは5つ：しらべ方 → 使うブロック → 形 → 並べかえ → 答えの動き', 'まず「しらべ方」で、まちがえたところの少し前から1ターンずつ見よう']],
      ['⚔️ じっせんモード', ['はじめから全部遊べる。3章が終わってからがおすすめ。どのステージも、何章のあとがおすすめかが出る', '広いマップで、答えはいくつもある', 'ブロックにはコストがある。コインを拾ったり敵をたおしたりするとポイントがふえる', '敵は何回かのウェーブで来る。ウェーブのあいだにプログラムを書きかえられる', 'ブロックは持ち物。一度買ったブロックは手元に残り、次のウェーブでは足りない分だけポイントがへる', 'ミッションをクリアしたときに、のこったポイントがスコア。ランキングはこのタブレット・スマホの中だけ']],
      ['マグマと空飛ぶ敵', ['マグマは、ブロックのないところへ1ターンに1まわりずつ広がる。地面を歩く敵には大ダメージ', '流れ出たマグマは3ターンで固まって岩になる（工事ロボでこわせる）。マグマだまりは固まらない', '工事ロボで土をこわすと、マグマだまりから流れ出す。ブロックを置くと止められる', '運ぶロボは「持つ」でマグマをつぼにくめる（じっせん・ストーリーではポイントがいる）。「下ろす」と、そこがマグマだまりになって、まわりへ広がる。そこからまたくめる', 'マグマが入ったマスのロボット・タレット・コインはこわれる。きょてんに入ったら負け。流す場所に気をつけよう', '空飛ぶ敵は、穴にもマグマにも落ちない。タレットや武器ロボでうとう', 'ストーリーでは、くんだつぼを「つぼ置き場」にもどすと、次のステージへ持っていける（5こまで）']],
      ['ストーリーモード', ['1人モードの中。はじめから遊べるけど、3章が終わってからがおすすめ', 'ロボット村を守る7つのステージを続けて遊ぶ。ステージの前に、どのロボットをどこに出すかをえらぶ', 'のこったポイント・ロボットとそのプログラム・使ったブロックは、次のステージへ持っていける', 'お店で、ポイントを使ってロボットをふやしたり、武器を強くしたりできる（そのぶんスコアはへる）', 'ウェーブをのりきるたびに自動でセーブ。とちゅうでやめても「続きから」遊べる', '最後にのこったポイントがスコア']],
      ['2人モード', ['タイトルの「2人モード」から。1台のタブレットやスマホで2人で遊ぶ。最初から遊べる', '🔰 れんしゅう：はじめての人は、ここから。光るところを見ながら、やり方を1つずつおぼえられる', '🤝 協力：1人1台ずつ受け持つ', '⚔️ 対戦：交代で、相手に見えないようにプログラムを作り、同時に動かす', 'ハンデは「おたすけロボ」。1人なら CPU と対戦できる']],
      ['🎒 そのほか', ['上のタブ：ロボットごとのプログラム、⚡ビーム、関数', 'ずかん・着せかえ：1人モードの下のボタン', 'ステージを作る：1人モードのカードから。はじめから使える。まだ習っていないものは、何章で習うかが出る']]
    ];
    var h = '<h3>❓ あそびかた</h3>' + S.map(function (s) { return '<div class="hsec"><b>' + s[0] + '</b><ul class="help">' + s[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      '<div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
    modalActs.close = closeModal;
    modal(h);
  }

  /* ---------- ヒント（しらべ方 → 使うブロック → 形 → 並べかえ → 答えの動き） ---------- */
  var HNAME = ['', 'しらべ方', '使うブロック', '形', '並べかえ', '答えの動き'];
  function hintLevel(ss) { return ss.hl != null ? ss.hl : ({ 1: 2, 2: 3, 3: 5 })[ss.h] || 0; } // v0.7までの3段のヒントを読みかえる
  function findAny(id) { for (var k in G.proj) { var f = find(id, G.proj[k]); if (f) return f; } return null; }
  function usesOp(ops) {
    var has = false;
    function walk(l) { l.forEach(function (n) { if (ops.indexOf(n.op) >= 0) has = true; if (n.body) walk(n.body); if (n.els) walk(n.els); }); }
    for (var k in G.proj) walk(G.proj[k]);
    return has;
  }
  // 今のプログラムを動かして、どこでうまくいかなかったかを調べる
  function analyze() {
    var o = { empty: !SIM.projectBlocks(G.st, G.proj) };
    if (o.empty) return o;
    var all = SIM.runAll(G.st, G.proj, G.st.arena ? G.rounds : null), res = all.result;
    o.status = res.status; o.reason = res.reason; o.code = res.code;
    o.pat = res.failedTest != null ? res.failedTest : null;
    var pi = o.pat != null ? o.pat : 0;
    if (o.pat == null) for (var i = 0; i < all.outs.length; i++) if (all.outs[i].result.warnings.length) { pi = i; break; }
    var out = all.outs[pi];
    o.pi = pi; o.multi = all.outs.length > 1;
    o.turns = out.records.length ? out.records[out.records.length - 1].turn : 0;
    o.warn = out.result.warnings[0] || null;
    if (res.status === 'clear') o.gr = SIM.grade(G.st, res);
    o.hasCond = usesOp(['if', 'while', 'until']);
    o.hasLoop = usesOp(['rep', 'while']);
    return o;
  }
  function debugHtml(o) {
    var st = G.st;
    if (o.empty) return '<p>まず、わかるところまでブロックを並べて実行してみよう。動かしてみると、どこがちがうか見えてくるよ。</p>';
    if (o.status === 'clear') {
      var h = '';
      if (!o.gr.passed) h += '<p>ゴールはできている！ あとは' + (st.required === 'short' ? '「短い」バッジ（ブロック' + st.target.blocks + '個以下）' : '「速い」バッジ（' + st.target.turns + 'ターン以下）') + 'が必要。</p>';
      else h += '<p>もうクリアできているよ！</p>';
      if (!o.gr.short) h += '<p>◆短くするには：同じ動きが続くところや、同じ形が何回も出てくるところを探して、「くり返す」などでまとめよう。</p>';
      if (!o.gr.fast) h += '<p>⚡速くするには：1ターンずつ見て、回り道や、いらない「待つ」がないか探そう。</p>';
      if (o.warn) h += '<p>うまくできなかった命令（黄色の「？」）があると、バッジは出ないよ。</p>';
      return h;
    }
    var li = [];
    if (o.multi && o.pat != null) li.push('パターン' + (o.pat + 1) + 'でうまくいかなかった。<button class="btn small-btn" data-act="hPat" data-p="' + o.pat + '">パターン' + (o.pat + 1) + 'を見る</button>');
    var focus = o.turns;
    if (o.warn) {
      var f = findAny(o.warn.nodeId);
      li.push('<b>' + o.warn.turn + 'ターン目</b>の「' + esc(f ? nodeText(f.node) : '命令') + '」ができなかった（' + esc(o.warn.reason) + '）。黄色の「？」のブロックだよ。');
      focus = o.warn.turn;
    }
    if (o.status === 'fail') li.push('<b>' + o.turns + 'ターン目</b>で「' + esc(o.reason) + '」になった。');
    else if (o.status === 'incomplete') li.push('プログラムが終わったとき：' + esc(o.reason || 'まだクリアになっていない'));
    else if (o.status === 'limit') { li.push(esc(o.reason) + '。同じことをずっとくり返していないか、最初から見よう。止まるはずのところで、条件が ✓ ✗ のどちらになっているかを見るといいよ。'); focus = o.warn ? o.warn.turn : 0; }
    var t = Math.max(0, focus - 2);
    li.push((t ? 'その少し前から' : '最初から') + '、「1ターン」で1つずつ見よう。<button class="btn small-btn" data-act="hFf" data-p="' + o.pi + '" data-t="' + t + '">' + (t ? t + 'ターン目まで進める' : '最初から1ターンずつ見る') + '</button>');
    li.push('1ターン進める前に、ロボットがどう動くか<b>予想</b>しよう。予想とちがったところが、直すところ。');
    if (o.hasCond) li.push('「もし」などの条件は、✓（合った）✗（合わなかった）で光る。思ったとおりか見よう。');
    if (o.hasLoop) li.push('くり返すのブロックには「何回目」が出る。');
    return '<ol class="hdbg">' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
  }
  // 並べかえヒント：答えのブロックを、ばらばらにしてプログラムに入れる
  function seeded(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  function applyParsons() {
    var proj = SIM.normProject(G.st, G.st.model);
    commit(function () {
      G.tabs.forEach(function (t) {
        var flat = [];
        (function walk(list) {
          list.forEach(function (n) {
            var c = SIM.clone([n])[0];
            if (c.body) c.body = [];
            if (c.els) c.els = [];
            flat.push(c);
            if (n.body) walk(n.body);
            if (n.els) walk(n.els);
          });
        })(proj[t.key] || []);
        var orig = flat.slice(), rnd = seeded(G.st.id + t.key);
        for (var i = flat.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), tmp = flat[i]; flat[i] = flat[j]; flat[j] = tmp; }
        if (flat.length > 1 && flat.every(function (x, i) { return x === orig[i]; })) flat.reverse();
        var arr = G.proj[t.key];
        arr.splice(0, arr.length);
        Array.prototype.push.apply(arr, flat);
      });
      G.prog = G.proj[G.tab];
      G.sel = { p: null, b: null, i: G.prog.length };
    }, 'add');
    renderTabs(); renderProg();
    showBubble('🧩 答えのブロックを、ばらばらにして入れたよ（数は入っている）。<b>順番</b>と、<b>どのブロックの中に入れるか</b>を考えて並べよう。ドラッグか、ブロックをタップして「動かす」で動かせるよ。前のプログラムは ↶ でもどせる。', 'info', [{ t: 'OK', act: 'close' }]);
  }
  // 答えの動き：答えのプログラムで動くところを見せる（自分のプログラムには入れない）。とちゅうで「次はどう動く？」と聞く
  function makeQuiz(recs) {
    var prev = {}, cand = [], lastOp = null;
    recs.forEach(function (rec, i) {
      var a = rec.acts[0]; if (!a) return;
      var flip = null;
      if (a.conds) for (var k in a.conds) { if (prev[k] != null && prev[k] !== a.conds[k]) flip = k; prev[k] = a.conds[k]; }
      if (flip && OPDEF[a.op] && a.op !== 'wait' && lastOp && lastOp !== a.op && OPDEF[lastOp]) cand.push({ i: i, op: a.op, alt: lastOp, cond: flip, v: a.conds[flip] });
      lastOp = a.op;
    });
    var pick = cand.length <= 3 ? cand : [cand[0], cand[Math.floor(cand.length / 2)], cand[cand.length - 1]];
    var q = {};
    pick.forEach(function (c, j) { c.swap = j % 2 === 1; q[c.i] = c; });
    return q;
  }
  function askQuiz(i) {
    var c = G.quiz[i], a = OPDEF[c.op].label, b = OPDEF[c.alt].label;
    var opts = c.swap ? [[b, 0], [a, 1]] : [[a, 1], [b, 0]];
    bubbleActs.q0 = function () { quizAns(i, opts[0][1]); };
    bubbleActs.q1 = function () { quizAns(i, opts[1][1]); };
    AUDIO.sfx('select');
    showBubble('🤔 <b>次、ロボットはどう動く？</b>', 'info', [{ t: opts[0][0], act: 'q0' }, { t: opts[1][0], act: 'q1' }]);
  }
  function quizAns(i, ok) {
    var c = G.quiz[i]; c.done = true;
    var f = findAny(c.cond);
    var why = f ? '「' + esc(condText(f.node.c)) + '」が' + (c.v ? '✓（合った）' : '✗（合わなかった）') + 'ので、「' + OPDEF[c.op].label + '」。' : '';
    log({ e: 'quiz', s: G.st.id, v: ok ? 'せいかい' : 'はずれ' });
    AUDIO.sfx(ok ? 'sw' : 'nope');
    showBubble((ok ? '⭕ <b>せいかい！</b> ' : '❌ <b>ざんねん。</b> ') + why, ok ? 'info' : 'warn', [{ t: 'つづける', act: 'qGo' }, { t: 'やめる', act: 'watchOff' }]);
  }
  function startWatch(p) {
    if (G.running) return;
    if (G.range) exitRange();
    if (G.moving) exitMove(true);
    G.watchSave = G.cur;
    G.mode = 'watch';
    G.proj = SIM.normProject(G.st, G.st.model);
    G.prog = G.proj[G.tab] || G.proj[G.tabs[0].key];
    renderTabs(); renderPalette(); renderProg();
    if (!startRun(true, { pat: p, one: true })) { endWatch(false); return; }
    G.quiz = makeQuiz(G.records);
    log({ e: 'watch', s: G.st.id });
    showBubble('👀 <b>答えのプログラムの動き</b>だよ（自分のプログラムには入らない）。「1ターン」か「▶ 実行」で進めよう。とちゅうで問題が出るよ。', 'info', [{ t: 'やめる', act: 'watchOff' }]);
  }
  function endWatch(done) {
    G.tok = ++TOK;
    setRunUI(false); setMark(null, 'run');
    G.mode = 'normal'; G.quiz = null; G.onePat = false; G.ff = 0;
    var sp = G.watchSave; G.watchSave = null;
    G.dirty = true;
    if (sp) restoreSpec(sp);
    resetWorld();
    showBubble(done ? '答えの動きはここまで。こんどは<b>自分のプログラム</b>を直してみよう。' : '自分のプログラムにもどったよ。', 'info', [{ t: 'OK', act: 'close' }]);
  }
  function debugRun(p, t) {
    if (t > 0) { if (startRun(false, { pat: p, ffTurn: t })) playNext(); }
    else if (startRun(true, { pat: p })) showBubble('「1ターン」で1つずつ進めよう。おす前に、ロボットがどう動くか<b>予想</b>してね。', 'info', [{ t: 'OK', act: 'close' }]);
  }
  function openHint() {
    if (G.running) return;
    if (!save.seen.hint) { save.seen.hint = 1; writeSave(); $('pHint').classList.remove('pulse'); }
    if (G.st.custom) { toast('自分で作ったステージには、ヒントはないよ'); return; }
    if (G.vs) { openVsHelp(); return; }
    if (G.st.lesson) { guideStart(GUIDE[G.st.id].filter(function (x) { return x.wait; })); return; }
    if (G.st.arena) { openArenaHelp(true); return; }
    var st = G.st, ss = sst(st.id), lv = hintLevel(ss);
    var an = analyze();
    function body() {
      var h = '<h3>💡 ヒント</h3><div class="hsteps">' + [1, 2, 3, 4, 5].map(function (i) { return '<span' + (i <= lv ? ' class="on"' : '') + '>' + i + ' ' + HNAME[i] + '</span>'; }).join('') + '</div>';
      if (lv >= 1) h += '<div class="hsec"><b>ヒント1：しらべ方</b>' + debugHtml(an) + '</div>';
      if (lv >= 2) h += '<div class="hsec"><b>ヒント2：使うブロック</b><div class="mrow" style="margin-top:4px">' + hintBlocks(st).map(function (b) { return '<span class="blk op-' + b.cls + '" style="font-size:13px;min-height:32px">' + b.ico + ' ' + esc(b.label) + '</span>'; }).join('') + '</div></div>';
      if (lv >= 3) h += '<div class="hsec"><b>ヒント3：形（？は自分で考えよう）</b><div class="code">' + esc(modelText(true)) + '</div></div>';
      if (lv >= 4) h += '<div class="hsec"><b>ヒント4：並べかえ</b><p>答えのブロックを、ばらばらにしてプログラムに入れるよ。<b>順番</b>と、<b>どのブロックの中に入れるか</b>を考えて並べよう。</p><button class="btn" data-act="hPz">🧩 ばらばらのブロックを入れる</button></div>';
      if (lv >= 5) h += '<div class="hsec"><b>ヒント5：答えの動き</b><p>答えのプログラムで、ロボットが1ターンずつ動くところを見られる。自分のプログラムには入らないよ。</p><button class="btn" data-act="hWatch">👀 答えの動きを見る</button></div>';
      var lock5 = lv === 4 && !ss.pzRun;
      h += '<div class="mrow">' + (lv < 5 && !lock5 ? '<button class="btn primary" data-act="hMore">ヒント' + (lv + 1) + '「' + HNAME[lv + 1] + '」を見る</button>' : '') + '<button class="btn ghost" data-act="close">とじる</button></div>';
      if (lock5) h += '<p class="small">ばらばらのブロックを入れて並べ、一度実行してみよう。それでもうまくいかないときは、ヒント5が見られるよ。</p>';
      if (lv === 0) h += '<p class="small">ヒントは5つ。少しずつ見よう。</p>';
      return h;
    }
    modalActs.hMore = function () {
      lv++; ss.hl = Math.max(hintLevel(ss), lv); writeSave();
      log({ e: 'hint2', s: st.id, lv: lv, v: HNAME[lv] });
      $('mbox').innerHTML = body();
      var secs = $('mbox').querySelectorAll('.hsec'); if (secs.length) secs[secs.length - 1].scrollIntoView({ block: 'nearest' });
    };
    modalActs.hPz = function () {
      $('mbox').innerHTML = '<h3>🧩 並べかえ</h3><p>今のプログラムを、ばらばらにした答えのブロックに入れかえるよ。今のプログラムは「↶ 元にもどす」でもどせる。</p><div class="mrow"><button class="btn primary" data-act="hPzGo">入れる</button><button class="btn ghost" data-act="hBack">やめる</button></div>';
    };
    modalActs.hBack = function () { $('mbox').innerHTML = body(); };
    modalActs.hPzGo = function () { closeModal(); ss.pz = 1; writeSave(); log({ e: 'parsons', s: st.id }); applyParsons(); };
    modalActs.hWatch = function () { closeModal(); startWatch(an.pat != null ? an.pat : (an.pi || 0)); };
    modalActs.hFf = function (b) { closeModal(); log({ e: 'debug', s: st.id, v: b.dataset.t }); debugRun(+b.dataset.p, +b.dataset.t); };
    modalActs.hPat = function (b) { closeModal(); G.viewPat = +b.dataset.p; resetWorld(); hideBubble(); AUDIO.sfx('select'); };
    modalActs.close = closeModal;
    modal(body());
  }
  $('pHint').addEventListener('click', function () { AUDIO.sfx('tap'); openHint(); });

  /* ---------- 着せかえ ---------- */
  function openSkins() {
    AUDIO.sfx('tap');
    var h = '<h3>🎨 着せかえ</h3><div class="mlist">' + SKINS.map(function (s) {
      var ok = skinOk(s);
      return '<button class="btn' + (save.skin === s.id ? ' primary' : '') + '" data-act="skin" data-id="' + s.id + '"' + (ok ? '' : ' disabled') + '><span class="skinrow">' + s.col.map(function (c) { return '<span class="sw" style="background:' + c + '"></span>'; }).join('') + s.name + (ok ? '' : '<span class="small">　🔒 ' + s.cond + '</span>') + '</span></button>';
    }).join('') + '</div><p class="small">ほかの着せかえは、これから増やしていくよ。</p><div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
    modalActs.skin = function (b) { save.skin = b.dataset.id; writeSave(); VIEW.setRobotSkin(save.skin); log({ e: 'skin', v: save.skin }); openSkins(); };
    modalActs.close = closeModal;
    modal(h);
  }

  /* ---------- ずかん（ロボット・こわせるもの・敵） ---------- */
  var ZUKAN_R = [
    { k: 'rb_carrier', ic: '📦', c: '#3a8dff', name: '運ぶロボ', d: '荷物を「持つ」「下ろす」ができる。' },
    { k: 'rb_builder', ic: '🔨', c: '#e9a400', name: '工事ロボ', d: 'ブロックを「置く」「こわす」ができる。こうげきはできない。' },
    { k: 'rb_weapon', ic: '⚔️', c: '#e2494d', name: '武器ロボ', d: '「こうげき」で前にビームを出す（とどくのは5マス先まで）。ビームの強さは「⚡ビーム」タブのプログラムで決める。' }
  ];
  var ZUKAN_T = [
    { k: 'tg_rock', ic: '🪨', c: '#6d6874', name: '岩', d: 'ビームの強さの分だけ数がへる。0になるとこわれる。何回かに分けてこうげきしてもいい。' },
    { k: 'tg_crystal', ic: '💎', c: '#2bb5d6', name: 'クリスタル', d: '数とぴったり同じ強さのビームでしかこわれない。ちがうと、はね返る。' },
    { k: 'tg_hidden', ic: '❓', c: '#7a4fd0', name: 'ナゾのクリスタル', d: '数がかくれている。はずすと「もっと大きい／小さい」を教えてくれる。ためせる回数は決まっている。' }
  ];
  var ZUKAN = [
    { t: 'normal', ic: '👾', c: '#9b59ff', name: 'ふつうの敵', d: '決まった道を行ったり来たりする。1だんならよじのぼれる。' },
    { t: 'swarm', ic: '🟢', c: '#63d35a', name: 'ちびっこ', d: 'よわい（強さ2）。でも数が多い。' },
    { t: 'chaser', ic: '👁', c: '#2b2b38', name: '追いかけ', d: '一番近いロボットへ、道を探して追いかけてくる。' },
    { t: 'armor', ic: '🛡', c: '#8a95a8', name: 'てっかめん', d: 'かたい（こうげきから3減らす）。重くてのぼれない。' },
    { t: 'shield', ic: '🔰', c: '#4a7dff', name: 'たて持ち', d: '前からのこうげきはたてでふせぐ。横か後ろからねらおう。' },
    { t: 'heat', ic: '🔥', c: '#ff6a2a', name: 'マグマ族', d: 'マグマの上でもへいき。' },
    { t: 'fly', ic: '🦇', c: '#6a3fa0', name: '空飛ぶ敵', d: '空をとぶので、あなやマグマに落ちない。' },
    { t: 'sapper', ic: '⛏', c: '#c07a2a', name: '工兵', d: '土や草のかべ、置いたブロックをこわして近道してくる（石やタレットはこわせない）。じっせんモードに出る。' }
  ];
  function zukanRow(seen, z) {
    return '<div class="zukan' + (seen ? '' : ' no') + '"><div class="ic" style="background:' + z.c + '">' + (seen ? z.ic : '？') + '</div><div>' + (seen ? '<b>' + esc(z.name) + '</b>' + esc(z.d) : '<b>？？？</b>まだ出会っていない') + '</div></div>';
  }
  function openZukan() {
    AUDIO.sfx('tap');
    var all = save.unlockAll;
    var h = '<h3>📖 ずかん</h3>' +
      '<div class="zsec">ロボット</div>' + ZUKAN_R.map(function (z) { return zukanRow(all || save.seen[z.k], z); }).join('') +
      '<div class="zsec">ビームでこわせるもの</div>' + ZUKAN_T.map(function (z) { return zukanRow(all || save.seen[z.k], z); }).join('') +
      '<div class="zsec">敵 <small>ビームの強さの分だけ数がへって、0でたおせる</small></div>' + ZUKAN.map(function (z) { return zukanRow(all || save.seen['en_' + z.t], z); }).join('') +
      '<p class="small">「ステージを作る」では、全部の敵を置けるよ。</p><div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
    modalActs.close = closeModal;
    modal(h);
  }

  /* ---------- ステージを作る ---------- */
  var LS_MAKER = 'robocode_maker';
  function defMaker() {
    var h = []; for (var z = 0; z < 6; z++) { h.push([]); for (var x = 0; x < 6; x++) h[z].push(1); }
    return { v: 1, w: 6, d: 6, h: h, start: [0, 5, 0], goal: [5, 0], cargos: [], targets: [], rocks: [], enemies: [], floats: [], robot: 'carrier', inv: 4, hp: 6, et: 'normal', skin: 'grass', name: '' };
  }
  var MK_SKINS = ['grass', 'forest', 'volcano', 'village', 'desert', 'snow', 'factory', 'sky', 'ocean', 'castle', 'space'];
  // 作ったステージの形をととのえる（形のちがうところは、はじめの値にもどす）
  function cleanMaker(m) {
    if (!isObj(m) || m.v !== 1) return defMaker();
    var d = defMaker();
    function n(v, lo, hi, def) { return typeof v === 'number' && v >= lo && v <= hi ? Math.floor(v) : def; }
    var W = n(m.w, 5, 10, 6), D = n(m.d, 5, 10, 6);
    function inside(p) { return Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number' && p[0] >= 0 && p[1] >= 0 && p[0] < W && p[1] < D; }
    var h = [];
    for (var z = 0; z < D; z++) { h.push([]); for (var x = 0; x < W; x++) { var v = Array.isArray(m.h) && Array.isArray(m.h[z]) ? m.h[z][x] : 1; h[z].push(typeof v === 'number' && v >= -1 && v <= 9 ? Math.floor(v) || (v < 0 ? -1 : 1) : 1); } }
    d.w = W; d.d = D; d.h = h;
    d.start = inside(m.start) ? [m.start[0], m.start[1], n(m.start[2], 0, 3, 0)] : [0, D - 1, 0];
    if (d.h[d.start[1]][d.start[0]] < 0 && !(Array.isArray(m.floats) && m.floats.some(function (f) { return Array.isArray(f) && f[0] === d.start[0] && f[1] === d.start[1]; }))) d.h[d.start[1]][d.start[0]] = 1;
    d.goal = m.goal === null ? null : inside(m.goal) ? [m.goal[0], m.goal[1]] : null;
    ['cargos', 'targets', 'rocks', 'enemies'].forEach(function (k) { d[k] = Array.isArray(m[k]) ? m[k].filter(inside) : []; });
    d.rocks.forEach(function (r) { if (typeof r[2] !== 'number') r[2] = 6; });
    d.enemies.forEach(function (e) { if (typeof e[2] !== 'string') e[2] = 'normal'; e[3] = typeof e[3] === 'number' && e[3] >= 0 && e[3] <= 3 ? Math.floor(e[3]) : 0; });
    d.robot = { carrier: 1, builder: 1, weapon: 1 }[m.robot] ? m.robot : 'carrier';
    d.inv = n(m.inv, 0, 99, 4); d.hp = n(m.hp, 1, 99, 6);
    if (typeof m.et === 'string') d.et = m.et;
    if (typeof m.skin === 'string' && MK_SKINS.indexOf(m.skin) >= 0) d.skin = m.skin; // 知らない景色名（新しい版のコードなど）は草原にする
    // 浮いているブロック [x, z, y]（y はブロックの下の段。地面より上、9段まで）
    var seen = {};
    d.floats = (Array.isArray(m.floats) ? m.floats : []).filter(function (f) {
      if (!inside(f) || typeof f[2] !== 'number' || f[2] < 0 || f[2] > 9) return false;
      var k = f[0] + ',' + f[1]; if (seen[k]) return false; seen[k] = 1; return true;
    }).map(function (f) { return [f[0], f[1], Math.floor(f[2])]; });
    if (typeof m.name === 'string') d.name = m.name.slice(0, 20);
    if (isObj(m.cond)) {
      var ok = { goal: 1, cargo: 1, enemies: 1, rocks: 1 };
      d.cond = { clear: Array.isArray(m.cond.clear) ? m.cond.clear.filter(function (c) { return ok[c]; }) : null, stop: !!m.cond.stop, warn: !!m.cond.warn,
        turns: n(m.cond.turns, 0, 99, 0), blocks: n(m.cond.blocks, 0, 99, 0) };
      if (d.cond.clear && !d.cond.clear.length) d.cond.clear = null;
    }
    return d;
  }
  var MK = (function () { try { return cleanMaker(JSON.parse(localStorage.getItem(LS_MAKER) || 'null')); } catch (e) {} return defMaker(); })();
  var mkTool = 'up';
  function saveMaker() { try { localStorage.setItem(LS_MAKER, JSON.stringify(MK)); } catch (e) {} }
  // 作ったステージをいくつも取っておく（robocode_maker_slots：[{ n: 名前, t: 保存した時刻, m: ステージ }]、30こまで）
  var LS_MKSLOTS = 'robocode_maker_slots', MK_SLOT_MAX = 30;
  function mkSlots() {
    try { var a = JSON.parse(localStorage.getItem(LS_MKSLOTS) || '[]'); if (Array.isArray(a)) return a.filter(function (x) { return isObj(x) && isObj(x.m); }).slice(0, MK_SLOT_MAX); } catch (e) {}
    return [];
  }
  function mkSlotsSave(a) { try { localStorage.setItem(LS_MKSLOTS, JSON.stringify(a)); return true; } catch (e) { toast('保存できなかった（いっぱいかも）'); return false; } }
  function mkDate(t) { var d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
  function openMkSlots() {
    var a = mkSlots(), h = '<h3>💾 作ったステージ</h3>';
    h += '<div class="mks-new"><input id="mksName" maxlength="20" placeholder="名前（例：ジャンプの道）" value="' + esc(MK.name || '') + '"><button class="btn primary" data-act="mksAdd">いまのを保存</button></div>';
    h += '<p class="small">' + a.length + ' / ' + MK_SLOT_MAX + 'こ。「よびだす」と、いま作っているステージとおきかわるよ（先に保存しておこう）。</p><div class="mks-list">';
    if (!a.length) h += '<p class="small" style="opacity:.8">まだ保存したステージはないよ。</p>';
    a.forEach(function (x, i) {
      h += '<div class="mks-row"><div class="mks-n"><b>' + esc(x.n || ('ステージ' + (i + 1))) + '</b><small>' + mkDate(x.t || 0) + '　' + (x.m.w || 6) + '×' + (x.m.d || 6) + '</small></div>' +
        '<button class="btn primary" data-mks="load" data-t="' + (x.t || 0) + '">よびだす</button><button class="btn" data-mks="over" data-t="' + (x.t || 0) + '">上書き</button><button class="btn" data-mks="del" data-t="' + (x.t || 0) + '">消す</button></div>';
    });
    h += '</div><div class="mrow"><button class="btn" data-act="close">とじる</button></div>';
    modal(h);
    modalActs.close = closeModal;
    modalActs.mksAdd = function () {
      var a = mkSlots(); if (a.length >= MK_SLOT_MAX) { toast(MK_SLOT_MAX + 'こまで。いらないものを消してね'); return; }
      MK.name = ($('mksName').value || '').trim().slice(0, 20) || ('ステージ' + (a.length + 1));
      a.unshift({ n: MK.name, t: Date.now(), m: JSON.parse(JSON.stringify(MK)) });
      if (mkSlotsSave(a)) { saveMaker(); AUDIO.sfx('ok'); toast('「' + MK.name + '」を保存したよ'); openMkSlots(); renderMaker(); }
    };
    $('mbox').onclick = function (e) {
      var b = e.target.closest('[data-mks]'); if (!b) return;
      // 番号ではなく保存した時刻でさがす（ほかのタブで保存がふえても、ちがうものを消さない）
      var a = mkSlots(), t = +b.dataset.t, i = -1; a.forEach(function (y, j) { if ((y.t || 0) === t && i < 0) i = j; }); var x = a[i]; if (!x) { toast('見つからなかった。開きなおしてね'); openMkSlots(); return; }
      if (b.dataset.mks === 'load') { MK = cleanMaker(x.m); MK.name = x.n || MK.name; saveMaker(); closeModal(); renderMaker(); AUDIO.sfx('ok'); toast('「' + (x.n || '') + '」をよびだしたよ'); }
      else if (b.dataset.mks === 'over') { if (!confirmTwice('mksOver' + i)) return; MK.name = x.n; x.m = JSON.parse(JSON.stringify(MK)); x.t = Date.now(); if (mkSlotsSave(a)) { saveMaker(); toast('上書きしたよ'); openMkSlots(); } }
      else if (b.dataset.mks === 'del') { if (!confirmTwice('mksDel' + i)) return; a.splice(i, 1); if (mkSlotsSave(a)) { toast('消したよ'); openMkSlots(); } }
    };
  }
  var MK_TOOLS = [['up', '⬆ 高く'], ['down', '⬇ 低く'], ['void', '⬛ あな'], ['float', '🟫 うくブロック'], ['robot', '🤖 ロボット'], ['goal', '🏁 ゴール'], ['cargo', '📦 荷物'], ['target', '🎯 置き場'], ['rock', '💎 クリスタル'], ['enemy', '👾 敵'], ['erase', '🧽 消す']];
  // ステージを作るは最初から開いている。全部のロボット・ブロック・置ける物が使える。まだ習っていないものには、何章で習うかを出す
  function makerOpen() { return true; }
  // それぞれのものを、本編の何章で初めて使うか
  var FIRST_CH = (function () {
    var F = { ops: {}, conds: {}, enemies: {}, robots: {} };
    function put(m, k, ch) { if (k && m[k] == null) m[k] = ch; }
    STAGES.forEach(function (s) {
      if (chapterOf(s).extra) return;
      allPal(s).forEach(function (o) { put(F.ops, o, s.ch); });
      (s.conds || []).forEach(function (c) { put(F.conds, c, s.ch); });
      [s].concat(s.tests || []).forEach(function (v) { (v.enemies || []).forEach(function (e) { put(F.enemies, e.t, s.ch); }); });
      put(F.robots, s.robot, s.ch); (s.robots || []).forEach(function (r) { put(F.robots, r.t, s.ch); });
    });
    return F;
  })();
  function chTag(L, kind, k) { var c = FIRST_CH[kind][k]; if (L.all || c == null) return ''; var got = kind === 'robots' ? (k === 'carrier' || (k === 'builder' ? L.ops.place : L.ops.attack)) : kind === 'enemies' ? L.enemies[k] : L[kind][k]; return got ? '' : c; }
  function learned() {
    var all = save.unlockAll || passed(lastMain().id), L = { ops: {}, conds: {}, vals: {}, vars: {}, toks: {}, xops: {}, enemies: {}, all: all };
    var last = -1;
    STAGES.forEach(function (s, i) { if (passed(s.id)) last = i; });
    STAGES.forEach(function (s, i) {
      if (!all && i > last) return;
      allPal(s).forEach(function (o) { L.ops[o] = 1; });
      (s.conds || []).forEach(function (c) { L.conds[c] = 1; });
      (s.vals || []).forEach(function (c) { L.vals[c] = 1; });
      (s.vars || []).forEach(function (c) { L.vars[c] = 1; });
      (s.toks || []).forEach(function (c) { L.toks[c] = 1; });
      (s.ops || []).concat(s.fops || []).forEach(function (c) { L.xops[c] = 1; });
      [s].concat(s.tests || []).forEach(function (v) { (v.enemies || []).forEach(function (e) { L.enemies[e.t] = 1; }); });
    });
    if (all) ZUKAN.forEach(function (z) { if (z.t !== 'sapper') L.enemies[z.t] = 1; }); // 工兵はじっせんモードだけ
    return L;
  }
  function mkAllowed(L) {
    return { builder: true, weapon: true, tools: { rock: true, enemy: true } };
  }
  // まだ習っていないもの（習う章の順）
  function mkNotYet(L) {
    var items = [];
    function add(kind, k, name) { var c = chTag(L, kind, k); if (c) items.push([c, name]); }
    add('robots', 'builder', '工事ロボ'); add('robots', 'weapon', '武器ロボ');
    var NM = { while: '〜の間くり返す', until: '〜まで待つ', set: '変数に入れる', add: '変数に足す', call: '関数を使う', if: 'もし' };
    ['jump', 'pick', 'drop', 'place', 'dig', 'attack', 'wait', 'rep', 'if', 'while', 'until', 'set', 'add', 'call'].forEach(function (o) { if (OPDEF[o]) add('ops', o, NM[o] || OPDEF[o].label); });
    ZUKAN.forEach(function (z) { add('enemies', z.t, z.name); });
    items.sort(function (a, b) { return a[0] - b[0]; });
    return items;
  }
  function mkFind(list, x, z) { for (var i = 0; i < list.length; i++) if (list[i][0] === x && list[i][1] === z) return i; return -1; }
  function openMaker() {
    show('scMake');
    AUDIO.playBgm('grass');
    renderMaker();
  }
  // 作っているステージを立体で見る。横長の画面では図のとなりにいつも出す。縦長の画面では「👀 立体で見る」で切りかえる
  //   3Dの描き場所はゲームと同じ canvas を使い回す（Safari で3Dの画面をふやさないため）
  //   オン・オフはどの画面でもえらべる（save.mk3d に覚える。はじめは横長の画面ならオン）
  var mk3dTm = 0;
  function mkWide() { return window.matchMedia && window.matchMedia('(min-width: 860px) and (min-aspect-ratio: 1/1)').matches; }
  function mk3dPref() { return save.mk3d == null ? mkWide() : !!save.mk3d; }
  function mk3dOn() { return screen === 'scMake' && mk3dPref(); }
  function mkView() {
    var on = mk3dOn();
    $('scMake').classList.toggle('mk3d', on);
    $('scMake').classList.toggle('mkwide', mkWide());
    $('mk3dBtn').textContent = on ? (mkWide() ? '🚫 立体をけす' : '🗺 図にもどる') : '👀 立体で見る';
    if (!on) { canvas.style.zIndex = ''; canvas.style.visibility = 'hidden'; VIEW.setInteractive(false); return; }
    if (!glReady()) return;
    canvas.style.zIndex = '3'; canvas.style.visibility = 'visible';
    VIEW.setInteractive(true);
    clearTimeout(mk3dTm);
    mk3dTm = setTimeout(function () {
      if (!mk3dOn()) return;
      VIEW.setHost($('mkView'));
      try {
        var st = makerStage(), w = SIM.load(st);
        VIEW.setRobotTags([]);
        VIEW.setHost($('mkView'));
        VIEW.build(st, w, { skin: MK.skin });
      } catch (e) { log({ e: 'error', v: 'mk3d ' + String(e && e.message).slice(0, 80) }); }
    }, 60);
  }
  $('scMake').addEventListener('scroll', function () { if (mk3dOn()) VIEW.setHost($('mkView')); });
  window.addEventListener('resize', function () { if (screen === 'scMake') mkView(); });
  $('mk3dBtn').addEventListener('click', function () { AUDIO.sfx('tap'); save.mk3d = !mk3dPref(); writeSave(); mkView(); });
  // 3Dの枠が動いたり大きさがかわったら、canvas もそこへ合わせる（ずれて図の上にかぶらないように）
  if (window.ResizeObserver) new ResizeObserver(function () { if (mk3dOn()) VIEW.setHost($('mkView')); }).observe($('mkView'));
  function renderMaker() {
    var L = learned(), A = mkAllowed(L);
    if ((MK.robot === 'builder' && !A.builder) || (MK.robot === 'weapon' && !A.weapon)) MK.robot = 'carrier';
    if (A.tools[mkTool] === false) mkTool = 'up';
    $('mkTools').innerHTML = MK_TOOLS.map(function (t) {
      var lock = A.tools[t[0]] === false, tag = t[0] === 'rock' ? chTag(L, 'ops', 'attack') : t[0] === 'enemy' ? chTag(L, 'ops', 'attack') : '';
      return '<button class="btn' + (mkTool === t[0] ? ' on' : '') + (lock ? ' locked' : '') + '" data-tool="' + t[0] + '"' + (lock ? ' data-lock="1"' : '') + '>' + t[1] + (tag ? '<small class="mkch">' + tag + '章</small>' : '') + '</button>';
    }).join('');
    var g = $('mkGrid'); g.style.gridTemplateColumns = 'repeat(' + MK.w + ',1fr)';
    var arrows = ['⬆', '➡', '⬇', '⬅'], h = '';
    for (var z = 0; z < MK.d; z++) for (var x = 0; x < MK.w; x++) {
      var v = MK.h[z][x], o = '';
      if (MK.start[0] === x && MK.start[1] === z) o = '🤖' + arrows[MK.start[2]];
      else if (MK.goal && MK.goal[0] === x && MK.goal[1] === z) o = '🏁';
      else if (mkFind(MK.cargos, x, z) >= 0) o = '📦';
      else if (mkFind(MK.targets, x, z) >= 0) o = '🎯';
      else if (mkFind(MK.rocks, x, z) >= 0) o = '💎' + MK.rocks[mkFind(MK.rocks, x, z)][2];
      else if (mkFind(MK.enemies, x, z) >= 0) { var en0 = MK.enemies[mkFind(MK.enemies, x, z)]; o = (ZUKAN.filter(function (q) { return q.t === en0[2]; })[0] || ZUKAN[0]).ic + arrows[en0[3] || 0]; }
      var light = 92 - Math.min(9, v) * 6, fi = mkFind(MK.floats, x, z), fl = fi >= 0 ? '<span class="fl">' + (MK.floats[fi][2] + 1) + '</span>' : '';
      h += '<button class="mkc' + (v < 0 ? ' void' : '') + (fi >= 0 ? ' hasfl' : '') + '" data-x="' + x + '" data-z="' + z + '" style="' + (v < 0 ? '' : 'background:hsl(105,45%,' + light + '%)') + '"><span class="o">' + o + '</span>' + fl + (v < 0 ? '' : v) + '</button>';
    }
    g.innerHTML = h;
    function sel(id, val, opts) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
    var sizes = [5, 6, 7, 8, 9, 10].map(function (n) { return [n, n]; });
    $('mkOpts').innerHTML =
      '<label>横 ' + sel('mkW', MK.w, sizes) + '</label><label>縦 ' + sel('mkD', MK.d, sizes) + '</label>' +
      '<label>ロボット ' + sel('mkR', MK.robot, [['carrier', '運ぶロボ'], ['builder', '工事ロボ' + (chTag(L, 'robots', 'builder') ? '（' + chTag(L, 'robots', 'builder') + '章）' : '')], ['weapon', '武器ロボ' + (chTag(L, 'robots', 'weapon') ? '（' + chTag(L, 'robots', 'weapon') + '章）' : '')]]) + '</label>' +
      '<label>置けるブロック ' + sel('mkI', MK.inv, [0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map(function (n) { return [n, n]; })) + '</label>' +
      (A.tools.rock ? '<label>クリスタルの数 ' + sel('mkH', MK.hp, [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20].map(function (n) { return [n, n]; })) + '</label>' : '') +
      '<label>敵 ' + sel('mkE', MK.et, ZUKAN.filter(function (q) { return q.t !== 'sapper'; }).map(function (q) { var c = chTag(L, 'enemies', q.t); return [q.t, q.ic + q.name + (c ? '（' + c + '章）' : '')]; })) + '</label>' +
      mkCondHtml() +
      '<p class="small mkhelp">どうぐをえらんで、マスをタップ。「▶ 遊ぶ」で自分のステージをためせるよ。まだ習っていないロボットやブロックも使える。🟫 うくブロックは、タップするたびに1段ずつ高くなる（オレンジの数字がブロックの上の高さ）。下をくぐったり、あなの上に橋をかけたりできるよ。🤖と👾は、もう一度タップすると向きがかわる（たて持ちは前からのこうげきをふせぐ）。</p>' +
      (function () { var ny = mkNotYet(L); return ny.length ? '<p class="small mkhelp mknot"><b>まだ習っていないもの</b>（ステージモードの何章で習うか）<br>' + ny.map(function (x) { return esc(x[1]) + ' <b>' + x[0] + '章</b>'; }).join('・') + '</p>' : ''; })() +
      '<label>景色 ' + sel('mkS', MK.skin, [['grass', '草原'], ['forest', '森'], ['volcano', '火山'], ['village', '村'], ['desert', 'さばく'], ['snow', '雪山'], ['factory', '工場'], ['sky', '空の島'], ['ocean', '海'], ['castle', '城'], ['space', '宇宙']]) + '</label>';
    mkView();
  }
  $('mkTools').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tool]'); if (!b) return;
    if (b.dataset.lock) { AUDIO.sfx('nope'); toast('3章で使えるようになるよ'); return; }
    mkTool = b.dataset.tool; AUDIO.sfx('select'); renderMaker();
  });
  $('mkGrid').addEventListener('click', function (e) {
    var b = e.target.closest('.mkc'); if (!b) return;
    var x = +b.dataset.x, z = +b.dataset.z, v = MK.h[z][x];
    function clearAt() { [MK.cargos, MK.targets, MK.rocks, MK.enemies].forEach(function (l) { var i = mkFind(l, x, z); if (i >= 0) l.splice(i, 1); }); if (MK.goal && MK.goal[0] === x && MK.goal[1] === z) MK.goal = null; }
    var isStart = MK.start[0] === x && MK.start[1] === z;
    if (mkTool === 'up') MK.h[z][x] = Math.min(9, v < 0 ? 1 : v + 1);
    else if (mkTool === 'down') MK.h[z][x] = Math.max(1, v - 1);
    else if (mkTool === 'void') { if (isStart && mkFind(MK.floats, x, z) < 0) { toast('ロボットのいる場所はあなにできないよ'); return; } MK.h[z][x] = -1; clearAt(); }
    else if (mkTool === 'float') {
      // タップするたびに1段ずつ上げる。いちばん上（9段）の次は消える。地面とのあいだは1段以上あける（あなの上なら地面と同じ高さから）
      var fi = mkFind(MK.floats, x, z), base = v < 0 ? 0 : v + 1;
      if (fi < 0) MK.floats.push([x, z, Math.min(9, base)]);
      else if (MK.floats[fi][2] >= 9) MK.floats.splice(fi, 1);
      else MK.floats[fi][2]++;
      if (fi < 0 && base > 9) { toast('ここは高すぎて、上にうかせられないよ'); MK.floats.pop(); return; }
    }
    else if (v < 0 && mkFind(MK.floats, x, z) < 0) { toast('あなの上には置けないよ'); return; }
    else if (mkTool === 'robot') { if (isStart) MK.start[2] = (MK.start[2] + 1) % 4; else { clearAt(); MK.start = [x, z, MK.start[2]]; } }
    else if (isStart && mkTool !== 'erase') { toast('ロボットの場所には置けないよ（もう一度🤖でタップすると向きがかわる）'); return; }
    else if (mkTool === 'goal') { clearAt(); MK.goal = [x, z]; }
    else if (mkTool === 'cargo') { clearAt(); MK.cargos.push([x, z]); }
    else if (mkTool === 'target') { clearAt(); MK.targets.push([x, z]); }
    else if (mkTool === 'rock') { clearAt(); MK.rocks.push([x, z, MK.hp]); }
    else if (mkTool === 'enemy') {
      // もういる敵をタップすると、向きがかわる（たて持ちは前からのこうげきをふせぐので、向きが大事）
      var ei = mkFind(MK.enemies, x, z);
      if (ei >= 0 && MK.enemies[ei][2] === MK.et) MK.enemies[ei][3] = ((MK.enemies[ei][3] || 0) + 1) % 4;
      else { clearAt(); MK.enemies.push([x, z, MK.et, 2]); }
    }
    else if (mkTool === 'erase') { var fe = mkFind(MK.floats, x, z); if (fe >= 0 && !(MK.goal && MK.goal[0] === x && MK.goal[1] === z) && [MK.cargos, MK.targets, MK.rocks, MK.enemies].every(function (l) { return mkFind(l, x, z) < 0; })) MK.floats.splice(fe, 1); else clearAt(); }
    if ((mkTool === 'up' || mkTool === 'down') && mkFind(MK.floats, x, z) >= 0) { var ff = MK.floats[mkFind(MK.floats, x, z)]; if (ff[2] <= MK.h[z][x]) ff[2] = MK.h[z][x] + 1; if (ff[2] > 9) MK.floats.splice(mkFind(MK.floats, x, z), 1); }
    AUDIO.sfx('tap'); saveMaker(); renderMaker();
  });
  $('mkOpts').addEventListener('change', function (e) {
    var id = e.target.id, v = e.target.value;
    var ckey = e.target.dataset && e.target.dataset.cond;
    if (ckey) {
      var cd = mkCond(), k = { clear: cd.clear.slice(), stop: cd.stop, warn: cd.warn, turns: cd.turns, blocks: cd.blocks };
      if (ckey === 'turns' || ckey === 'blocks') k[ckey] = +v || 0;
      else if (ckey === 'stop' || ckey === 'warn') k[ckey] = e.target.checked;
      else {
        var i = k.clear.indexOf(ckey);
        if (e.target.checked && i < 0) k.clear.push(ckey);
        if (!e.target.checked && i >= 0) { if (k.clear.length === 1) { toast('クリアの条件は1つ以上えらんでね'); renderMaker(); return; } k.clear.splice(i, 1); }
      }
      MK.cond = k; AUDIO.sfx('tap'); saveMaker(); renderMaker(); return;
    }
    if (id === 'mkW' || id === 'mkD') {
      var nw = id === 'mkW' ? +v : MK.w, nd = id === 'mkD' ? +v : MK.d, h = [];
      for (var z = 0; z < nd; z++) { h.push([]); for (var x = 0; x < nw; x++) h[z].push(MK.h[z] && MK.h[z][x] != null ? MK.h[z][x] : 1); }
      MK.h = h; MK.w = nw; MK.d = nd;
      function inside(p) { return p[0] < nw && p[1] < nd; }
      MK.cargos = MK.cargos.filter(inside); MK.targets = MK.targets.filter(inside); MK.rocks = MK.rocks.filter(inside); MK.enemies = MK.enemies.filter(inside); MK.floats = MK.floats.filter(inside);
      if (MK.goal && !inside(MK.goal)) MK.goal = null;
      if (!inside(MK.start)) {
        // はみ出したロボットは、あなでない（またはうくブロックのある）マスへ
        var sp = null;
        for (var zz = nd - 1; zz >= 0 && !sp; zz--) for (var xx = 0; xx < nw && !sp; xx++) if (h[zz][xx] >= 0 || mkFind(MK.floats.filter(inside), xx, zz) >= 0) sp = [xx, zz];
        if (!sp) { h[nd - 1][0] = 1; sp = [0, nd - 1]; }
        MK.start = [sp[0], sp[1], MK.start[2]];
      }
    }
    if (id === 'mkR') MK.robot = v;
    if (id === 'mkI') MK.inv = +v;
    if (id === 'mkH') MK.hp = +v;
    if (id === 'mkE') MK.et = v;
    if (id === 'mkS') MK.skin = v;
    saveMaker(); renderMaker();
  });
  function mkCondHtml() {
    var a = mkCondAvail(), cd = mkCond(), ck = function (key, on, dis, label) { return '<label class="mkck' + (dis ? ' dis' : '') + '"><input type="checkbox" data-cond="' + key + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '>' + label + '</label>'; };
    var lim = function (key, val, list, unit) { return '<select data-cond="' + key + '"><option value="0">なし</option>' + list.map(function (n) { return '<option value="' + n + '"' + (n === val ? ' selected' : '') + '>' + n + unit + '</option>'; }).join('') + '</select>'; };
    return '<div class="mk-cond"><b>🎯 クリアするには</b><div class="mkck-row">' +
      ck('goal', cd.clear.indexOf('goal') >= 0, !a.goal, 'ゴールに着く') +
      ck('stop', cd.stop, cd.clear.indexOf('goal') < 0, 'ゴールで止まる') +
      ck('cargo', cd.clear.indexOf('cargo') >= 0, !a.cargo, '荷物を全部運ぶ') +
      ck('enemies', cd.clear.indexOf('enemies') >= 0, !a.enemies, '敵を全部たおす') +
      ck('rocks', cd.clear.indexOf('rocks') >= 0, !a.rocks, 'クリスタルを全部') +
      '</div><b>❌ 失敗になること</b><div class="mkck-row">' +
      ck('warn', cd.warn, false, '黄色の注意が出たら') +
      '<label class="mkck">ターンの上限 ' + lim('turns', cd.turns, [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60], 'ターン') + '</label>' +
      '<label class="mkck">ブロックの上限 ' + lim('blocks', cd.blocks, [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30], '個') + '</label>' +
      '</div></div>';
  }
  // クリア条件：作る人がえらぶ（MK.cond）。えらんでいないときは、置いた物から決める（今までと同じ）
  //   clear：goal・cargo・enemies・rocks、stop：ゴールで止まる、warn：黄色の注意で失敗、turns・blocks：上限（0 はなし）
  function mkCondAvail() { return { goal: !!MK.goal, cargo: MK.targets.length > 0 && MK.cargos.length > 0, enemies: MK.enemies.length > 0, rocks: MK.rocks.length > 0 }; }
  function mkCondAuto() {
    var a = mkCondAvail(), c = [];
    if (a.goal) c.push('goal');
    if (a.cargo) c.push('cargo');
    if (!c.length && a.enemies) c.push('enemies');
    if (!c.length && a.rocks) c.push('rocks');
    return c;
  }
  function mkCond() {
    var a = mkCondAvail(), k = MK.cond || {}, clear = (k.clear || mkCondAuto()).filter(function (c) { return a[c]; });
    if (!clear.length) clear = mkCondAuto();
    return { clear: clear, stop: !!k.stop && clear.indexOf('goal') >= 0, warn: !!k.warn, turns: k.turns || 0, blocks: k.blocks || 0 };
  }
  function mkCondText(cd) {
    var t = 'クリア：' + cd.clear.map(function (c) { return c === 'goal' && cd.stop ? 'ゴールで止まる' : MISSION[c]; }).join('・') + '。';
    var ng = [];
    if (cd.warn) ng.push('黄色の注意が出たら');
    if (cd.turns) ng.push(cd.turns + 'ターンをこえたら');
    if (cd.blocks) ng.push('ブロックを' + cd.blocks + '個より多く使ったら');
    return t + (ng.length ? '失敗：' + ng.join('・') + '。' : '');
  }
  function makerStage() {
    var L = learned();
    L.all = true; // 自分のステージでは、まだ習っていないブロックも使える
    function has(o) { return L.all || L.ops[o]; }
    function only(list, set) { return L.all ? list : list.filter(function (x) { return set[x] || set[x.replace('@', '')] || set['@' + x]; }); }
    var cd = mkCond(), clear = cd.clear.slice();
    var weapon = MK.robot === 'weapon';
    var st = {
      id: 'my', ch: 0, name: '自分のステージ', custom: true, skin: MK.skin,
      h: MK.h.map(function (row) { return row.map(function (v) { return v < 0 ? '.' : String(v); }).join(''); }),
      start: MK.start.slice(), goal: MK.goal ? MK.goal.slice() : null, robot: MK.robot, inventory: MK.inv,
      cargos: MK.cargos.map(function (c) { return [c[0], c[1]]; }), targets: MK.targets.map(function (c) { return [c[0], c[1]]; }),
      rocks: MK.rocks.map(function (c) { return [c[0], c[1], c[2], 1]; }),
      enemies: MK.enemies.map(function (c) { return { t: c[2], at: [c[0], c[1]], d: c[3] || 0 }; }),
      clear: clear,
      palette: ['fwd', 'right', 'left', 'jump'].concat(MK.robot === 'carrier' ? ['pick', 'drop'] : MK.robot === 'builder' ? ['place', 'dig'] : ['attack']).concat(['wait', 'rep', 'if', 'while', 'until', 'set', 'add', 'call']),
      wpalette: weapon ? ['energy', 'rep', 'if', 'while', 'set', 'add'] : null,
      funcs: [{ name: 'A', params: ['n'] }], fpalette: ['fwd', 'right', 'left', 'jump', 'pick', 'drop', 'place', 'dig', 'attack', 'wait', 'rep', 'if', 'while', 'set', 'add', 'call'].filter(function (o) { return o !== 'pick' && o !== 'drop' || MK.robot === 'carrier'; }),
      conds: ['wallF', 'holeF', 'pathF', 'cargoF', 'carry', 'enemyF', 'rockF', 'safeF', 'atGoal', 'enemyLeft', 'cmp'], vals: ['hp', 'energy', 'x', 'z'],
      vars: ['apple', 'banana', 'grape'], toks: ['apple', 'banana', 'grape', '@x', '@z', '@hp', '@energy'], ops: ['+', '-', '×', '÷', '%'],
      wheres: ['front', 'below', 'above'], ranges: { energy: [1, 9], wrep: [1, 9], rep: [1, 20] },
      extra: MK.floats.map(function (f) { return [f[0], f[2], f[1], 'wood']; }), floatTop: true,
      stopGoal: cd.stop || undefined, strictWarn: cd.warn || undefined, maxTurns: cd.turns || undefined, maxBlocks: cd.blocks || undefined,
      model: [], intro: '自分で作ったステージ。' + mkCondText(cd) + 'どんなプログラムでクリアできるかな？'
    };
    if (MK.name) st.name = MK.name;
    // ここまでに習ったものだけにする
    st.palette = st.palette.filter(has);
    st.fpalette = st.fpalette.filter(has);
    if (st.wpalette) st.wpalette = st.wpalette.filter(has);
    if (!has('call')) { delete st.funcs; delete st.fpalette; }
    st.conds = only(st.conds, L.conds); st.vals = only(st.vals, L.vals); st.vars = only(st.vars, L.vars); st.toks = only(st.toks, L.toks); st.ops = only(st.ops, L.xops);
    if (!st.conds.length) delete st.conds;
    if (!st.goal) delete st.goal;
    if (!weapon) delete st.wpalette;
    st.target = { blocks: 0, turns: 0, ok: false }; st.hintOps = [];
    return st;
  }
  $('mkPlay').addEventListener('click', function () {
    var st = makerStage();
    if (!st.clear.length) { AUDIO.sfx('nope'); toast('ゴール・置き場・敵・クリスタルのどれかを置いてね'); return; }
    if (st.targets.length && st.cargos.length < st.targets.length) { AUDIO.sfx('nope'); toast('置き場の数だけ、荷物を置いてね'); return; }
    AUDIO.sfx('tap'); openStage(st);
  });
  $('mkClear').addEventListener('click', function () { if (!confirmTwice('mkClear')) return; MK = defMaker(); saveMaker(); renderMaker(); });
  $('mkSlots').addEventListener('click', function () { AUDIO.sfx('tap'); openMkSlots(); });
  $('mkBack').addEventListener('click', function () { AUDIO.sfx('tap'); showSolo(); });
  function mkCode() { return 'RC1:' + btoa(unescape(encodeURIComponent(JSON.stringify(MK)))); }
  $('mkCopy').addEventListener('click', function () {
    var code = mkCode();
    modalActs.cp = function () { var ta = $('mkTa'); ta.focus(); ta.select(); try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(code).then(function () { toast('コピーしました'); }, function () { toast('コピーできなかった。長おしでコピーしてね'); }); else { document.execCommand('copy'); toast('コピーしました'); } } catch (e) {} };
    modalActs.close = closeModal;
    modal('<h3>📋 ステージのコード</h3><p class="small">このコードを友だちにわたすと、「📥 読みこむ」で同じステージを遊べるよ。</p><textarea id="mkTa" style="width:100%;height:120px;font-size:12px" readonly>' + esc(code) + '</textarea><div class="mrow"><button class="btn primary" data-act="cp">コピー</button><button class="btn" data-act="close">とじる</button></div>');
  });
  $('mkLoad').addEventListener('click', function () {
    modalActs.ld = function () {
      var v = ($('mkTa').value || '').trim();
      try {
        if (v.indexOf('RC1:') !== 0) throw 0;
        var m = JSON.parse(decodeURIComponent(escape(atob(v.slice(4)))));
        if (!m || !m.h || !m.start || m.w > 10 || m.d > 10) throw 0;
        MK = cleanMaker(m); saveMaker(); closeModal(); renderMaker(); toast('読みこみました');
      } catch (e) { toast('コードが読めなかった'); }
    };
    modalActs.close = closeModal;
    modal('<h3>📥 コードを読みこむ</h3><textarea id="mkTa" style="width:100%;height:120px;font-size:12px" placeholder="RC1: から始まるコードをはりつけてね"></textarea><div class="mrow"><button class="btn primary" data-act="ld">読みこむ</button><button class="btn" data-act="close">やめる</button></div>');
  });

  /* ---------- 設定・保護者メニュー ---------- */
  function openSettings() {
    AUDIO.sfx('tap');
    var h = '<h3>⚙️ 設定</h3>' +
      '<div class="toggle"><span>BGM</span><button class="btn' + (save.bgm ? ' green' : '') + '" data-act="tBgm">' + (save.bgm ? 'ON' : 'OFF') + '</button></div>' +
      '<div class="toggle"><span>効果音</span><button class="btn' + (save.se ? ' green' : '') + '" data-act="tSe">' + (save.se ? 'ON' : 'OFF') + '</button></div>' +
      '<p class="small">iPhoneはマナーモードだと音が出ないことがあります。</p>' +
      '<div class="mrow"><button class="btn" data-act="help">❓ あそびかた</button><button class="btn" data-act="parent">👪 保護者メニュー</button><button class="btn" data-act="close">とじる</button></div>' +
      '<p class="small">ROBOTS CODE ' + VERSION + '。3D表示に three.js（MIT License）を使っています。</p>';
    modalActs.tBgm = function () { save.bgm = !save.bgm; writeSave(); AUDIO.setOn('bgm', save.bgm); openSettings(); };
    modalActs.tSe = function () { save.se = !save.se; writeSave(); AUDIO.setOn('se', save.se); openSettings(); };
    modalActs.parent = openParent;
    modalActs.help = openHelp;
    modalActs.close = closeModal;
    modal(h);
  }
  function openParent() {
    var h = '<h3>👪 保護者メニュー</h3>' +
      '<p class="small">遊んだ記録（ステージごとのちょうせん回数・失敗の理由・ヒント・かかった時間）はこの端末の中だけに保存されています。下のボタンでコピーして、改善の相談に使ってください。</p>' +
      '<div class="mlist">' +
      '<button class="btn primary" data-act="copyLog">📋 遊んだ記録をコピー（' + logArr.length + '件）</button>' +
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
        if (e.r === 'clear') a.clear++;
        else if (e.r === 'fail' || e.r === 'limit') { a.fail++; var rs = (SIM.REASONS[e.c] || e.c) + (e.pat ? '（パターン' + e.pat + '）' : ''); a.reasons[rs] = (a.reasons[rs] || 0) + 1; }
        else if (e.r === 'incomplete') { a.inc++; if (e.c && e.c !== 'incomplete') { var ri = SIM.REASONS[e.c] || e.c; a.reasons[ri] = (a.reasons[ri] || 0) + 1; } }
        else if (e.r === 'stop') a.stop++;
        if (e.prog) a.lastProg = e.prog;
      }
      if (e.e === 'hint') a.hint = Math.max(a.hint, e.lv);
      if (e.e === 'hint2') a.hint2 = Math.max(a.hint2 || 0, e.lv);
      if (e.e === 'parsons') a.pz = 1;
      if (e.e === 'watch') a.watch = 1;
      if (e.e === 'quiz') { a.qn = (a.qn || 0) + 1; if (e.v === 'せいかい') a.qok = (a.qok || 0) + 1; }
      if (e.e === 'leave' || e.e === 'hide') a.time += Math.min(e.dur || 0, 3600000);
      if (e.e === 'skip') a.skip = 1;
    });
    L.push('');
    L.push('【ステージごと】');
    STAGES.forEach(function (st) {
      var a = A[st.id]; if (!a) return;
      var ss = save.st[st.id] || {};
      L.push(sname(st) + (sname(st) !== st.id ? '（' + st.id + '）' : '') + ' ' + st.name + '：開いた' + a.opens + '回・実行' + a.runs + '回（クリア' + a.clear + '・失敗' + a.fail + '・とちゅう' + a.inc + (a.stop ? '・止めた' + a.stop : '') + '）' +
        ' ヒント' + (a.hint2 ? a.hint2 + '（' + HNAME[a.hint2] + '）' : a.hint ? '旧' + a.hint : '0') + (a.pz ? '・並べかえ使用' : '') + (a.watch ? '・答えの動きを見た' : '') + (a.qn ? '・予想' + (a.qok || 0) + '/' + a.qn : '') + ' バッジ ' + (ss.c ? '✓' : '－') + (ss.s ? '◆' : '－') + (ss.f ? '⚡' : '－') + (ss.p ? '' : ' 未クリア') + (a.skip ? ' とばした' : '') + ' 時間' + dur(a.time) +
        (ss.bb != null ? ' 最少ブロック' + ss.bb + '（めやす' + st.target.blocks + '）' : ''));
      var rs = Object.keys(a.reasons);
      if (rs.length) L.push('　失敗・とちゅうの理由：' + rs.map(function (k) { return k + '×' + a.reasons[k]; }).join('、'));
      var ws = Object.keys(a.warns);
      if (ws.length) L.push('　うまくできなかった命令があった実行：' + a.wruns + '回（最初の1つ：' + ws.map(function (k) { return k + '×' + a.warns[k]; }).join('、') + '）');
      if (a.lastProg) L.push('　最後に実行したプログラム：' + a.lastProg);
    });
    var last = null;
    for (var i = logArr.length - 1; i >= 0; i--) if (logArr[i].s) { last = logArr[i]; break; }
    if (last) L.push('最後にいたステージ：' + last.s + (passed(last.s) ? '（クリア済み）' : '（まだクリアしていない）'));
    L.push('');
    L.push('【くわしい記録（新しい順・最大300件）】');
    var NAME = { start: '開始', leave: 'ステージを出た', hide: 'アプリを離れた', pass: 'クリア', hint: '旧ヒント', hint2: 'ヒント', parsons: '並べかえヒントを入れた', watch: '答えの動きを見た', quiz: '予想', debug: 'しらべ方で進めた', skip: 'とばした', skin: '着せかえ', copy: '記録をコピー', unlockAll: '全ステージ開放' };
    logArr.slice(-300).reverse().forEach(function (e) {
      var s = fmt(e.t) + ' ' + (e.s || '') + ' ';
      if (e.e === 'run') {
        var r = e.r === 'clear' ? 'クリア' + (e.sh ? '◆' : '') + (e.fa ? '⚡' : '') + (e.ps ? '' : '（バッジ不足）') : e.r === 'fail' ? '失敗（' + (SIM.REASONS[e.c] || e.c) + (e.pat ? '・パターン' + e.pat : '') + '）' : e.r === 'incomplete' ? 'とちゅうで終わった' + (e.c && e.c !== 'incomplete' ? '（' + (SIM.REASONS[e.c] || e.c) + '）' : '') : e.r === 'limit' ? '終わらない' : '止めた';
        s += '実行 ' + r + ' ブロック' + e.b + ' ターン' + e.tu + (e.w ? ' できなかった命令' + e.w + '（最初：' + (SIM.REASONS[e.wc] || e.wc) + '）' : '');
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
  // ほかのタブで遊んだとき：セーブを読みなおして、古い内容で上書きしないようにする
  window.addEventListener('storage', function (e) {
    if (e.key === LS_SAVE || e.key === null) {
      save = loadSave();
      if (screen === 'scTitle') showTitle();
      else if (screen === 'scSolo') showSolo();
      else if (screen === 'scSelect') showSelect();
      else if (screen === 'scStory') showStory();
      else if (screen === 'scArena') showArena();
    }
    if (e.key === LS_MAKER && screen !== 'scMake') { try { MK = cleanMaker(JSON.parse(e.newValue || 'null')); } catch (x) {} }
  });
  // 3Dの表示が消えたとき（タブをたくさん開くと、スマホでは起きやすい）：もどったら作りなおす
  function bindGl(cv) {
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); log({ e: 'gl', v: 'lost' }); setTimeout(glCheck, 3000); }, false);
    cv.addEventListener('webglcontextrestored', function () { log({ e: 'gl', v: 'restored' }); glRedraw(); }, false);
  }
  bindGl(canvas);
  VIEW.onCanvas(function (nc) { canvas = nc; bindGl(nc); });
  crashLog = function (m) { log({ e: 'error', v: m }); };
  // 起動で作れなかったときは、少し待って新しい canvas で2回までためす（前のページの分が返されるのを待つ）。それでもだめなら案内を出す
  if (!VIEW.glOk()) {
    log({ e: 'gl', v: 'fail' });
    var glTry = 0;
    (function again() {
      setTimeout(function () {
        if (VIEW.glOk()) return;
        if (VIEW.glRetry()) { log({ e: 'gl', v: 'auto-ok' }); glRedraw(); return; }
        if (++glTry < 2) again(); else glNotice();
      }, glTry ? 2000 : 800);
    })();
  }
  AUDIO.setOn('se', save.se);
  AUDIO.setOn('bgm', save.bgm);
  $('ver').textContent = 'ROBOTS CODE ' + VERSION;
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  showTitle();
  function setProject(spec) {
    commit(function () { G.proj = SIM.normProject(G.st, spec); G.prog = G.proj[G.tab]; G.sel = { p: null, b: null, i: G.prog.length }; });
    renderTabs(); renderPalette(); renderProg();
  }
  window.ROBOCODE = { save: function () { return save; }, report: buildReport, openStage: openStage, setProject: setProject, switchTab: switchTab, openMaker: openMaker, showArena: showArena, showSelect: showSelect, showParty: showParty, vsStart: vsStart, G: G };
})();
