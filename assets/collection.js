// ゲーム一覧ページ（サンプル・イベント共通）。同じフォルダの games.json を読んで表示する。
// <body data-mode="list"> … 一覧 / <body data-mode="print"> … 印刷用QRシート
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NEW_DAYS = 14;
  const mode = document.body.dataset.mode || 'list';
  let info = {}, games = [], activeTag = '', oneAuthor = false;

  const isNew = g => { const t = Date.parse(g.added); return !isNaN(t) && Date.now() - t < NEW_DAYS * 864e5; };
  const gameUrl = g => new URL(g.path, location.href).href;
  const href = p => p.endsWith('/') ? p : p + '/';

  function renderHead() {
    document.title = (info.title || 'ゲーム一覧') + ' - 作ってみたゲームの発表会';
    // 「づくり講座」「第1弾」が途中で改行されないようにする
    $('title').innerHTML = esc(info.title).replace(/づくり講座|第\d+[弾回]/g, '<span class="nb">$&</span>');
    $('lead').textContent = info.lead || '';
    $('evmeta').innerHTML = [info.date && '<i>日程</i>' + esc(info.date), info.place && '<i>会場</i>' + esc(info.place)].filter(Boolean).map(s => '<span>' + s + '</span>').join('');
  }

  // about: [{h, p:[...], ul:[...], tables:[{caption, goal, rows:[[...]]}]}]。**太字** と [文字](URL) だけ使える
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  function renderAbout() {
    const a = info.about;
    if (!Array.isArray(a) || !a.length || !$('about')) return;
    $('about').innerHTML = a.map(s => `<div class="sect"><h2>${esc(s.h)}</h2>` +
      (s.p || []).map(t => '<p>' + inline(t) + '</p>').join('') +
      (s.ul && s.ul.length ? '<ul>' + s.ul.map(t => '<li>' + inline(t) + '</li>').join('') + '</ul>' : '') +
      (s.tables || []).map(t => `<div class="tbl"><h3>${esc(t.caption)}</h3>` +
        (t.goal ? `<div class="goal">到達点：${inline(t.goal)}</div>` : '') +
        '<table>' + (t.rows || []).map(r => '<tr>' + r.map((c, i) => i ? '<td>' + inline(c) + '</td>' : '<th scope="row">' + inline(c) + '</th>').join('') + '</tr>').join('') + '</table></div>').join('') +
      '</div>').join('');
    $('about').hidden = false;
    $('gamesh').hidden = false;
  }

  function card(g) {
    const p = href(g.path);
    return `
      <div class="card">
        <a class="thumb" href="${esc(p)}" ${g.thumbnail ? `style="background-image:url('${esc(g.thumbnail)}')"` : ''}>
          ${g.thumbnail ? '' : '<div class="ph">🎮</div>'}
        </a>
        <div class="body">
          ${isNew(g) || g.rating === 3 ? `<div class="labels">${isNew(g) ? '<span class="new">NEW</span>' : ''}${g.rating === 3 ? '<span class="rec">おすすめ</span>' : ''}</div>` : ''}
          <h2><a href="${esc(p)}">${esc(g.title)}</a></h2>
          ${g.author && !oneAuthor ? `<div class="author">制作者: ${esc(g.author)}</div>` : ''}
          <p>${esc(g.description)}</p>
          <div class="meta">${g.playtime ? '<span>⏱ ' + esc(g.playtime) + '</span>' : ''}${g.controls ? '<span>' + controls(g.controls) + '</span>' : ''}</div>
          <div class="chips">${(g.tags || []).map(t => '<span class="chip">' + esc(t) + '</span>').join('')}</div>
          <div class="acts">
            <div class="btns">
              <a class="play" href="${esc(p)}">遊ぶ ▶</a>
              <a class="dl" href="${esc(p)}index.html" download="${esc(g.id)}.html">⬇ ダウンロード</a>
            </div>
            <a class="qr" href="qr/${esc(g.id)}.png" target="_blank" title="QRコード（新しいタブで画像を開く）"><img src="qr/${esc(g.id)}.png" alt="${esc(g.title)} のQRコード（新しいタブで画像を開く）" loading="lazy"></a>
          </div>
        </div>
      </div>`;
  }

  // series: 同じシリーズのゲームを1枚にまとめたカード（games.json の series）。中から直接遊べる
  function seriesCard(s) {
    const items = s.games.map(x => ({ ...games.find(g => g.id === x.id), note: x.note })).filter(g => g.path);
    return `
      <section class="card series">
        <div class="shead">
          <h2>${esc(s.title)}</h2><span class="snum">${items.length}本</span>${items.some(g => g.rating === 3) ? '<span class="srec">おすすめ</span>' : ''}
          <p>${esc(s.lead)}</p>
        </div>
        <div class="sgrid">${items.map(g => {
      const p = href(g.path);
      return `
          <div class="sitem">
            <a class="sgo" href="${esc(p)}">
              <span class="sthumb" ${g.thumbnail ? `style="background-image:url('${esc(g.thumbnail)}')"` : ''}></span>
              <span class="stxt">${isNew(g) ? '<span class="new">NEW</span>' : ''}${g.id === s.start ? '<span class="sfirst">はじめての人はここから</span>' : ''}<b>${esc(g.title)}</b><span class="snote">${esc(g.note || g.description)}</span></span>
            </a>
            <div class="sacts"><a class="play" href="${esc(p)}" aria-label="${esc(g.title)} を遊ぶ">遊ぶ ▶</a><a class="dl" href="${esc(p)}index.html" download="${esc(g.id)}.html">⬇ ダウンロード</a><a class="dl" href="qr/${esc(g.id)}.png" target="_blank" aria-label="${esc(g.title)} のQRコード（新しいタブで画像を開く）">QR</a></div>
          </div>`;
    }).join('')}
        </div>
      </section>`;
  }
  // まとめるのは、しぼりこんでいないときだけ（検索やタグでは1本ずつ見つかるように）
  function cards(list) {
    const all = !activeTag && !$('q').value.trim();
    const ss = all ? (info.series || []) : [], done = new Set();
    // rating 1 は、一覧の下の「ほかのゲームも見る」に折りたたむ（シリーズのカードに入るものと、全部が1のときは除く）
    const low = all ? list.filter(g => g.rating === 1 && !ss.some(s => s.games.some(y => y.id === g.id))) : [];
    const rest = low.length < list.length ? low : [];
    list = list.filter(g => !rest.includes(g));
    // top: true のシリーズは、新しいゲームが増えても、いつも一番上（持ち主 2026-12-31）
    const top = ss.filter(s => s.top && list.some(g => s.games.some(y => y.id === g.id)));
    top.forEach(s => done.add(s));
    return top.map(seriesCard).join('') + list.map(g => {
      const s = ss.find(x => x.games.some(y => y.id === g.id));
      if (!s) return card(g);
      if (done.has(s)) return '';
      done.add(s);
      return seriesCard(s);
    }).join('') + (rest.length ? `
      <details class="more" id="more"${more ? ' open' : ''}>
        <summary><span class="mopen">ほかのゲームも見る（${rest.length}本）</span><span class="mclose">ほかのゲームを閉じる</span></summary>
        <div class="grid">${rest.map(card).join('')}</div>
      </details>` : '');
  }
  // 開いたかどうかは、ゲームから戻ってきたときのために、タブを閉じるまで覚えておく
  const MORE_KEY = 'collection_more:' + location.pathname;
  let more = false;
  try { more = sessionStorage.getItem(MORE_KEY) === '1'; } catch (e) { /* 保存できなくても動く */ }
  function saveMore(open) {
    more = open;
    try { sessionStorage.setItem(MORE_KEY, open ? '1' : '0'); } catch (e) { /* 同上 */ }
  }

  // controls は「スマホの操作 / PCの操作」。区切りがあれば 📱 / 💻 を付けて出す
  function controls(c) {
    const [sp, pc] = String(c).split(' / ');
    return pc === undefined ? '🕹 ' + esc(c) : '📱 ' + esc(sp) + '　💻 ' + esc(pc);
  }

  // links: 一覧の下に出す、ほかの一覧への入口（サンプル一覧 → 試作中 など）。トップのカードと同じ見た目
  function renderLinks() {
    const ls = Array.isArray(info.links) ? info.links : [];
    if (!ls.length || !$('grid')) return;
    const kindName = k => k === 'event' ? 'イベント' : k === 'trial' ? '試作中' : k === 'baby' ? '赤ちゃん' : k === 'kids' ? '幼児' : 'サンプル';
    const el = document.createElement('section');
    el.className = 'links';
    el.innerHTML = '<h2 class="sec">ほかの一覧</h2><div class="grid">' + ls.map(c => `
      <a class="card coll" href="${esc(href(c.path))}">
        <div class="thumb" ${c.thumbnail ? `style="background-image:url('${esc(c.thumbnail)}')"` : ''}>${c.thumbnail ? '' : '<div class="ph">🎮</div>'}</div>
        <div class="body">
          <span class="kind">${kindName(c.kind)}</span>
          <h2>${esc(c.title)}</h2>
          <p>${esc(c.lead)}</p>
          <span class="play">一覧を見る ▶</span>
        </div>
      </a>`).join('') + '</div>';
    $('grid').after(el);
  }
  // back: 上の戻るリンクの行き先を、トップではなくほかの一覧にする（試作中 → サンプル一覧 など）
  function renderBack() {
    const b = info.back, a = document.querySelector('.toplink');
    if (!b || !b.path || !a) return;
    a.href = href(b.path);
    a.textContent = '← ' + (b.title || 'ゲーム一覧');
  }

  function renderList() {
    const q = $('q').value.trim().toLowerCase();
    const list = games.filter(g => (!activeTag || (g.tags || []).includes(activeTag)) &&
      (!q || [g.title, g.description, g.author, ...(g.tags || [])].join(' ').toLowerCase().includes(q)));
    $('count').textContent = list.length + ' / ' + games.length + ' 本';
    $('grid').innerHTML = !games.length
      ? '<div class="msg">ゲームはまだありません。<br>講座のあとに掲載します。</div>'
      : list.length ? cards(list) : '<div class="msg">該当するゲームがありません</div>';
  }
  function renderTags() {
    const all = [...new Set(games.flatMap(g => g.tags || []))];
    $('tags').innerHTML = all.length ? ['', ...all].map(t => `<button type="button" class="tag${t === activeTag ? ' on' : ''}" aria-pressed="${t === activeTag}" data-t="${esc(t)}">${t ? esc(t) : 'すべて'}</button>`).join('') : '';
  }

  function renderPrint() {
    $('sheet').innerHTML = games.length ? games.map(g => `
      <div class="item">
        <img src="qr/${esc(g.id)}.png" alt="">
        <div class="t">${esc(g.title)}</div>
        ${g.author ? `<div class="a">制作者: ${esc(g.author)}</div>` : ''}
        <div class="u">${esc(gameUrl(g).replace(/^https?:\/\//, ''))}</div>
      </div>`).join('') : '<p>ゲームはまだありません。</p>';
    $('pageurl').textContent = location.href.replace(/print\.html.*$/, '').replace(/^https?:\/\//, '');
  }

  fetch('games.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      info = data || {};
      games = (info.games || []).slice();
      // rating（3〜1）があれば高い順（同じ評価は新しい順、評価なしは最後）。なければイベントは書いた順、それ以外は新しい順
      const byNew = (a, b) => String(b.added || '').localeCompare(String(a.added || ''));
      if (games.some(g => g.rating)) games.sort((a, b) => (b.rating || 0) - (a.rating || 0) || byNew(a, b));
      else if (info.kind !== 'event') games.sort(byNew);
      renderHead();
      if (mode === 'print') { renderPrint(); return; }
      $('tags').addEventListener('click', e => { const b = e.target.closest('.tag'); if (!b) return; activeTag = b.dataset.t; renderTags(); renderList(); [...$('tags').children].find(x => x.dataset.t === activeTag)?.focus(); });
      $('q').addEventListener('input', renderList);
      // toggle は親へ伝わらないので、capture で受ける
      $('grid').addEventListener('toggle', e => { if (e.target.id === 'more' && e.target.isConnected) saveMore(e.target.open); }, true);
      // 全ゲームが同じ制作者なら、カードに制作者を出さない（サンプル一覧など）
      oneAuthor = games.length > 1 && new Set(games.map(g => g.author || '')).size === 1;
      renderAbout();
      renderBack();
      renderLinks();
      if (!games.length) { $('bar').hidden = true; $('count').hidden = true; }
      renderTags(); renderList();
    })
    .catch(() => {
      const el = $('grid') || $('sheet');
      el.innerHTML = '<div class="msg">ゲーム一覧を読み込めませんでした。<br>ファイルを直接開いた場合（file://）は読み込めません。Web サーバー経由で開いてください。</div>';
    });
})();
