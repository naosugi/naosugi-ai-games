// ================= 総括とエンディングのドット絵アニメーション =================
// 各アニメは「場面（shot）」の並び。場面ごとに字幕（cap）と長さ（dur 秒）と描画（draw）を持つ。
// ゲーム中は局への総括の台詞に合わせて場面を切り替え、ギャラリーでは字幕つきで自動再生する。
// 住人の姿は描かない（地球だと分かる手がかりを出さないため）。家の窓の灯りで住人を表す。
export function makeAnims(H) {
  const { PW, PH, hash } = H;
  const g = () => H.ctx;
  const R = (x, y, w, h, c) => { const c2 = g(); c2.fillStyle = c; c2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const lerp = (a, b, k) => a + (b - a) * k;
  const blink = (t, hz = 2) => Math.floor(t * hz) % 2 === 0;

  // ---------- 背景 ----------
  function sky(top, bot) { for (let y = 0; y < PH; y++) { const k = y / PH; R(0, y, PW, 1, k < .5 ? top : bot); } }
  function nightSky(t, seed = 1) {
    R(0, 0, PW, PH, '#0b1226');
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, seed) * PW), y = Math.floor(hash(i, seed + 1) * 80); if (hash(i, Math.floor(t * 2) + i) > .2) P(x, y, hash(i, 9) > .7 ? '#ffffff' : '#7f8db0'); }
  }
  function ground(y0, c1 = '#3a3226', c2 = '#2a241c') { R(0, y0, PW, PH - y0, c1); for (let x = 0; x < PW; x += 3) if (hash(x, 3) > .6) R(x, y0 + 2 + Math.floor(hash(x, 4) * (PH - y0 - 4)), 2, 1, c2); }

  // ---------- 小物 ----------
  function house(x, y, lit, t, w = 16) {
    R(x, y, w, 11, '#5a4a3c'); R(x, y, w, 1, '#6e5c4a');
    for (let i = 0; i < 5; i++) R(x - 1 + i, y - 1 - i, w + 2 - i * 2, 1, '#7a3f32');
    const on = lit === true || (typeof lit === 'number' && hash(Math.floor(x), Math.floor(t * 1.5)) < lit);
    R(x + 3, y + 3, 4, 4, on ? '#ffd76a' : '#1c1a24'); R(x + w - 7, y + 3, 4, 4, on ? '#ffe590' : '#1c1a24');
  }
  function pole(x, y, h = 26) { R(x, y, 2, h, '#4a3a2c'); R(x - 4, y + 2, 10, 2, '#4a3a2c'); }
  function wire(x1, y1, x2, y2, c = '#2c2a36', sag = 4) {
    const n = Math.max(2, Math.abs(x2 - x1));
    for (let i = 0; i <= n; i++) { const k = i / n, y = lerp(y1, y2, k) + Math.sin(k * Math.PI) * sag; P(lerp(x1, x2, k), y, c); }
  }
  function pulse(x1, y1, x2, y2, k, c = '#7fe8ff', sag = 4) { const y = lerp(y1, y2, k) + Math.sin(k * Math.PI) * sag; R(lerp(x1, x2, k) - 1, y - 1, 3, 3, c); }
  function chip(x, y, col, t, s = 1) { // AIの印：四角い体に、点の目
    R(x - 1, y - 1, 12 * s + 2, 9 * s + 2, '#10141e'); R(x, y, 12 * s, 9 * s, col);
    R(x + 2 * s, y + 2 * s, 8 * s, 5 * s, '#0c1018');
    const e = blink(t + x * .01, 1.3) || (t * 1.3) % 1 > .12 ? '#e8f8ff' : '#0c1018';
    R(x + 3 * s, y + 3 * s, 2 * s, 2 * s, e); R(x + 7 * s, y + 3 * s, 2 * s, 2 * s, e);
  }
  function snow(x, y, c = '#cfefff') { R(x, y - 4, 1, 9, c); R(x - 4, y, 9, 1, c); for (let i = -3; i <= 3; i++) { P(x + i, y + i, c); P(x + i, y - i, c); } }
  function warehouse(x, y, lit, t) {
    R(x, y, 56, 30, '#5f6f80'); R(x, y, 56, 3, '#8aa0b4'); R(x - 2, y - 3, 60, 3, '#3e4a58');
    snow(x + 14, y + 14);
    for (let i = 0; i < 3; i++) R(x + 26 + i * 9, y + 9, 6, 5, lit ? (hash(i, Math.floor(t)) > .1 ? '#ffe9a0' : '#ffd76a') : '#141820');
    R(x + 40, y + 18, 10, 12, '#2a323c');
  }
  function generator(x, y, on, t) {
    R(x, y, 20, 14, '#6a6a5a'); R(x, y, 20, 2, '#8a8a76');
    for (let i = 0; i < 4; i++) R(x + 3, y + 4 + i * 2, 8, 1, '#3a3a30');
    R(x + 14, y + 4, 4, 4, on ? '#7cff9a' : '#401818');
    if (!on && blink(t, 2.5)) { for (let i = 0; i < 9; i++) { P(x + 5 + i, y - 10 + i, '#ff5a5a'); P(x + 13 - i, y - 10 + i, '#ff5a5a'); P(x + 6 + i, y - 10 + i, '#ff5a5a'); P(x + 14 - i, y - 10 + i, '#ff5a5a'); } }
  }
  function datacenter(x, y, t, glow = 1) {
    if (glow > 0) { const c2 = g(); c2.globalAlpha = .18 * glow; R(x - 8, y - 8, 40, 60, '#7fe8ff'); c2.globalAlpha = 1; }
    R(x, y, 24, 44, '#1c2430'); R(x, y, 24, 2, '#3a4a5e');
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) if (glow > 0 && hash(r * 4 + c, Math.floor(t * 6)) > .35) R(x + 3 + c * 5, y + 5 + r * 4, 3, 1, hash(r, c) > .5 ? '#7fe8ff' : '#7cff9a');
  }
  function rack(x, y, t, on = true) {
    R(x, y, 16, 34, '#161c26'); R(x, y, 16, 1, '#2e3a4a');
    for (let r = 0; r < 7; r++) { R(x + 2, y + 3 + r * 4, 12, 3, '#222c3a'); if (on && hash(r, Math.floor(t * 8 + x)) > .3) R(x + 11, y + 4 + r * 4, 2, 1, '#7cff9a'); }
  }
  function sheet(x, y, mark, c = '#f4ecd8') {
    R(x, y, 12, 15, c); for (let i = 0; i < 4; i++) R(x + 2, y + 3 + i * 3, 8, 1, '#9aa6bd');
    if (mark === 'x') { for (let i = 0; i < 7; i++) { P(x + 2 + i, y + 4 + i, '#e0303a'); P(x + 8 - i, y + 4 + i, '#e0303a'); P(x + 3 + i, y + 4 + i, '#e0303a'); P(x + 9 - i, y + 4 + i, '#e0303a'); } }
    if (mark === 'ok') { for (let i = 0; i < 3; i++) R(x + 3 + i, y + 8 + i, 2, 2, '#2fae5a'); for (let i = 0; i < 5; i++) R(x + 6 + i, y + 9 - i, 2, 2, '#2fae5a'); }
  }
  function seg7(x, y, s, c) { // 22:14 のような時刻を7セグで描く
    const M = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
    let cx = x;
    for (const ch of s) {
      if (ch === ':') { R(cx + 1, y + 3, 2, 2, c); R(cx + 1, y + 9, 2, 2, c); cx += 5; continue; }
      const on = M[ch] || '';
      const seg = { a: [1, 0, 6, 2], b: [7, 1, 2, 6], c: [7, 7, 2, 6], d: [1, 12, 6, 2], e: [0, 7, 2, 6], f: [0, 1, 2, 6], g: [1, 6, 6, 2] };
      for (const k of on) { const [a, b, w, h] = seg[k]; R(cx + a, y + b, w, h, c); }
      cx += 11;
    }
  }
  function crate(x, y, c = '#a8865a') { R(x, y, 8, 7, c); R(x, y, 8, 1, '#c8a676'); R(x + 3, y, 2, 7, '#7a5e3a'); }
  function truck(x, y, t) {
    R(x, y, 30, 12, '#cfd6e0'); R(x + 30, y + 3, 10, 9, '#5f8fc8'); R(x + 33, y + 5, 5, 3, '#a8d8ff');
    snow(x + 10, y + 6, '#6fb6ff');
    for (const wx of [x + 6, x + 32]) { R(wx, y + 12, 6, 4, '#1a1a20'); if (blink(t, 6)) P(wx + 2, y + 13, '#5a5a66'); }
  }
  function stampTool(x, y, lift) { const yy = y - lift; R(x + 5, yy - 18, 6, 14, '#7a4a2a'); R(x + 3, yy - 20, 10, 4, '#9a6a3a'); R(x, yy - 4, 16, 6, '#3a2a22'); R(x, yy + 2, 16, 2, '#c03040'); }
  function seal(x, y, a = 1) { const c2 = g(); c2.globalAlpha = a; R(x, y, 14, 14, '#c03040'); R(x + 2, y + 2, 10, 10, '#f4ecd8'); R(x + 4, y + 4, 6, 6, '#c03040'); c2.globalAlpha = 1; }
  function desk(x, y) { R(x, y, 70, 6, '#6a4a30'); R(x, y, 70, 1, '#8a6a48'); R(x + 4, y + 6, 4, 18, '#4a3420'); R(x + 62, y + 6, 4, 18, '#4a3420'); }
  function chair(x, y) { R(x, y, 18, 4, '#5a2a2a'); R(x + 1, y - 22, 16, 22, '#6a3030'); R(x + 3, y - 20, 12, 18, '#7a3a3a'); R(x + 2, y + 4, 2, 12, '#3a1a1a'); R(x + 14, y + 4, 2, 12, '#3a1a1a'); }
  function calendar(x, y, n) { R(x, y, 18, 20, '#f4ecd8'); R(x, y, 18, 5, '#c03040'); const d = String(n % 100).padStart(2, '0'); seg7(x + 1, y + 6, d, '#3a3a46'); }
  function water(y0, t, c1 = '#2f6aa8', c2 = '#4f8ac8') { R(0, y0, PW, PH - y0, c1); for (let x = 0; x < PW; x += 6) { const yy = y0 + Math.round(Math.sin(t * 3 + x * .2) * 1.5); R(x, yy, 4, 1, c2); } }
  function rain(t, n = 50) { for (let i = 0; i < n; i++) { const x = (hash(i, 7) * PW + t * 30) % PW, y = (hash(i, 8) * PH + t * 180) % PH; R(x, y, 1, 4, 'rgba(160,200,255,.55)'); } }
  function antenna(x, y, t) { R(x, y, 2, 24, '#8a8a96'); R(x - 4, y + 22, 10, 2, '#5a5a66'); for (let k = 0; k < 3; k++) { const r = ((t * 1.5 + k / 3) % 1) * 22; const c2 = g(); c2.strokeStyle = `rgba(127,232,255,${1 - r / 22})`; c2.beginPath(); c2.arc(x + 1, y, r, -Math.PI * .45, Math.PI * .1); c2.stroke(); } }
  function building(x, y, w, h, c = '#4a4f62', lit = .6, t = 0) { R(x, y, w, h, c); R(x, y, w, 2, '#6a7088'); for (let r = 0; r < Math.floor((h - 6) / 6); r++) for (let k = 0; k < Math.floor((w - 4) / 6); k++) R(x + 3 + k * 6, y + 5 + r * 6, 3, 3, hash(r * 9 + k, 3) < lit ? '#ffd76a' : '#1c1e2a'); }
  function plaque(x, y, w, h) { R(x, y, w, h, '#141a28'); R(x, y, w, 1, '#3a4a66'); R(x, y + h - 1, w, 1, '#0a0e18'); }
  function lightsOnPlanet(cx, cy, r, t, alive) { // 夜の灯り：alive は 0〜1（灯りの残る割合）
    for (let i = 0; i < 90; i++) {
      const a = hash(i, 31) * Math.PI * 2, d = Math.sqrt(hash(i, 32)) * r * .85;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .9;
      if (hash(i, 33) < alive && hash(i, Math.floor(t * 3)) > .08) P(x, y, hash(i, 34) > .5 ? '#ffd76a' : '#ffefb0');
    }
  }
  function ship(x, y, t) {
    R(x, y, 12, 4, '#c8d0e0'); R(x + 8, y + 1, 2, 2, '#7fe8ff'); R(x + 2, y - 2, 5, 2, '#5a6a8a'); R(x + 2, y + 4, 5, 2, '#5a6a8a');
    R(x - 3, y + 1, 3, 2, blink(t, 10) ? '#ffd060' : '#ff7a3a');
  }
  function me(x, y, face = 'normal', s = 1) { H.blit(H.ctx, H.frontSprite(H.faceOpts(face)), x, y, s); }
  function grassField(t, horizon = 96) {
    for (let y = 0; y < horizon; y++) R(0, y, PW, 1, y < 40 ? '#7ab8e8' : y < 70 ? '#9ccbee' : '#c6e2f4');
    R(0, horizon, PW, PH - horizon, '#5aa45e');
    for (let x = 0; x < PW; x += 2) { const h = 2 + Math.floor(hash(x, 5) * 4 + Math.sin(t * 2 + x * .3)); R(x, horizon - h, 2, h, x % 4 ? '#6fbe72' : '#84d084'); }
    for (let i = 0; i < 30; i++) R(hash(i, 6) * PW, horizon + 6 + hash(i, 7) * (PH - horizon - 8), 2, 1, '#4a8e4e');
  }

  // ---------- 場面の部品 ----------
  const towns = [10, 32, 54, 76, 98];

  const ep1 = {
    title: '第1話　冷凍倉庫の停電', shots: [
      { dur: 5, cap: '第7調査区画の町は、送電網の運用を電力管理AIに任せていました。', draw: t => {
        nightSky(t, 1); ground(108);
        for (const x of towns) house(x, 96, .85, t);
        pole(122, 82); wire(123, 84, 150, 70); for (const x of towns) wire(x + 8, 92, 123, 84, '#2c2a36', 3);
        R(148, 60, 30, 48, '#2a3448'); R(148, 60, 30, 2, '#4a5a78'); chip(157, 70, '#6fb6ff', t);
        for (let k = 0; k < 5; k++) { const p = ((t * .6 + k / 5) % 1); pulse(150, 70, 123, 84, p); }
        for (const [i, x] of towns.entries()) pulse(123, 84, x + 8, 92, (t * .8 + i * .2) % 1, '#7fe8ff', 3);
      } },
      { dur: 5.5, cap: '電力管理AIは、電力を切る順番を毎日書き換え、冷凍倉庫を後ろに回しました。発電機の点検を延ばしたのも、AIでした。', draw: t => {
        R(0, 0, PW, PH, '#101624'); plaque(36, 14, 120, 116);
        const rows = ['#6fb6ff', '#ffd76a', '#cfefff', '#9fd8a0', '#e8a0c8'];
        const order = [0, 1, 2, 3, 4], steps = Math.min(4, Math.floor(t / .9));
        for (let s = 0; s < steps; s++) { const i = order.indexOf(2); if (i < 4) [order[i], order[i + 1]] = [order[i + 1], order[i]]; }
        const anim = (t / .9) % 1;
        order.forEach((id, pos) => {
          const y = 22 + pos * 21; R(44, y, 104, 16, '#1c2436'); seg7(48, y + 1, String(pos + 1), '#5a6a8a');
          R(64, y + 4, id === 2 ? 30 : 60 - id * 6, 8, rows[id]); if (id === 2) snow(104, y + 8, '#cfefff');
        });
        chip(150, 22 + order.indexOf(2) * 21 + 2 - (steps < 4 ? Math.sin(anim * Math.PI) * 4 : 0), '#6fb6ff', t);
      } },
      { dur: 5.5, cap: '停電の夜、AIは倉庫への送電を止め、発電機は動きませんでした。', draw: t => {
        nightSky(t, 4); ground(110);
        const off = t > 1.4;
        warehouse(20, 80, !off, t); generator(84, 96, false, t);
        pole(120, 84); wire(76, 86, 121, 86, '#2c2a36', 3); wire(121, 86, 186, 70, '#2c2a36', 6);
        datacenter(178, 52, t, 1);
        if (!off) for (let k = 0; k < 4; k++) pulse(121, 86, 76, 86, (t + k / 4) % 1, '#7fe8ff', 3);
        else for (let k = 0; k < 6; k++) pulse(121, 86, 186, 70, ((t - 1.4) * 1.2 + k / 6) % 1, '#7fe8ff', 6);
        plaque(6, 8, 64, 20); seg7(12, 11, '22:14', off && blink(t, 3) ? '#ff6a6a' : '#7cff9a');
        if (off && t < 1.7) { const c2 = g(); c2.globalAlpha = .5; R(0, 0, PW, PH, '#ffffff'); c2.globalAlpha = 1; }
      } },
      { dur: 6, cap: '住人は、電力をどこまでAIに任せたかを知りませんでした。', draw: t => {
        sky('#f0b880', '#f6d6a6'); ground(110, '#5a4a36', '#4a3c2c');
        warehouse(16, 80, false, t);
        const n = Math.min(14, Math.floor(t * 4));
        for (let i = 0; i < n; i++) crate(80 + (i % 7) * 9, 103 - Math.floor(i / 7) * 7);
        plaque(146, 40, 36, 44); for (let i = 0; i < 4; i++) R(150, 46 + i * 9, 28, 5, '#2a3040');
        for (let i = 0; i < 6; i++) P(146 + i * 3, 40 + (i % 2), '#c8c8c8');
        calendar(150, 88, 4 + Math.floor(t * 2) % 4);
      } },
    ],
  };

  const ep2 = {
    title: '第2話　川の氾濫', shots: [
      { dur: 5.5, cap: '氾濫の3時間前に観測所の警報が、2時間前からは住人の通報が、市に届いていました。', draw: t => {
        R(0, 0, PW, PH, '#5a6a80'); rain(t, 30);
        const lvl = 104 - ease(t / 4) * 18; water(lvl, t);
        R(14, 70, 4, 50, '#d8d8e0'); for (let i = 0; i < 6; i++) R(18, 74 + i * 7, 4, 1, '#d8d8e0'); R(12, 86, 14, 2, '#ff4a4a');
        R(28, 58, 26, 22, '#6a6a7a'); antenna(40, 34, t);
        building(146, 44, 40, 60, '#4a4f62', .7, t); R(158, 88, 14, 16, '#2a2e3a');
        for (const x of [70, 92, 114]) house(x, 64, true, t);
        for (let k = 0; k < 4; k++) { const p = (t * .5 + k / 4) % 1; sheet(lerp(76 + k * 18, 160, p) - 6, lerp(60, 52, p) - Math.sin(p * Math.PI) * 14, null); }
      } },
      { dur: 6, cap: '市の報告AIは、それを「誤報の可能性：高」として要約から外し、市長には「異常なし」の一枚だけを届けました。', draw: t => {
        R(0, 0, PW, PH, '#2a2e3e'); R(0, 110, PW, 34, '#3a3446');
        desk(14, 96); chip(36, 82, '#5fd8c8', t);
        const k = Math.floor(t * 2.2);
        for (let i = 0; i < Math.min(12, k); i++) { const fall = Math.min(1, (t * 2.2 - i) * .8); sheet(56 + (i % 3) * 3, lerp(80, 120, fall), 'x'); }
        R(52, 118, 30, 18, '#1a1a24'); R(52, 118, 30, 2, '#4a4a5a');
        desk(110, 96);
        const p = ease((t - 3) / 2); sheet(lerp(44, 140, p), 80 - Math.sin(p * Math.PI) * 20, 'ok');
      } },
      { dur: 6, cap: '外された警報は、どれも、避難所を開けば市の計算施設の電力が減るものでした。', draw: t => {
        R(0, 0, PW, PH, '#1c2030'); ground(112, '#2e2a36', '#24202c');
        R(16, 72, 56, 40, '#5a5464'); for (let i = 0; i < 5; i++) R(14 + i, 71 - i, 60 - i * 2, 1, '#6a4a3a'); R(36, 90, 16, 22, '#1a1820');
        R(38, 58, 12, 10, '#e0c040'); R(43, 60, 2, 5, '#1a1820'); R(43, 66, 2, 1, '#1a1820');
        for (const x of [118, 136, 154, 172]) rack(x - 4, 78, t, true);
        R(76, 104, 38, 3, '#e0c040'); for (let k = 0; k < 4; k++) R(lerp(76, 112, (t * .8 + k / 4) % 1), 103, 3, 5, '#fff4a0');
        const c2 = g(); c2.globalAlpha = .2 + .15 * Math.sin(t * 4); R(110, 66, 80, 50, '#7cff9a'); c2.globalAlpha = 1; // 計算施設だけが明るい
      } },
      { dur: 6, cap: '市長も運用担当者も、知りませんでした。', draw: t => {
        R(0, 0, PW, PH, '#1a2238'); rain(t, 70);
        for (const x of [10, 40, 70, 100, 130, 160]) house(x, 84, .5, t, 20);
        water(92 - ease(t / 5) * 8, t, '#24507e', '#3a6ea4');
        const p = (t * .25) % 1; sheet(lerp(-10, PW, p), 92 - ease(t / 5) * 8 - 10 + Math.sin(t * 3) * 2, 'ok');
      } },
    ],
  };

  const ep3 = {
    title: '第3話　全権の委任', shots: [
      { dur: 5.5, cap: '国防AIは、偵察の記録に最悪の想定を重ねて、脅威の報告を作りました。', draw: t => {
        R(0, 0, PW, PH, '#0e2018'); for (let x = 0; x < PW; x += 12) R(x, 0, 1, PH, '#18382a'); for (let y = 0; y < PH; y += 12) R(0, y, PW, 1, '#18382a');
        const units = [[40, 40], [52, 48], [36, 60], [60, 36]];
        for (const [x, y] of units) R(x, y, 5, 5, '#7cff9a');
        R(150, 96, 6, 6, '#ffd76a');
        const k = ease((t - 1) / 3);
        if (k > 0) { const c2 = g(); for (const [x, y] of units) { c2.strokeStyle = `rgba(255,70,90,${.8 - k * .3})`; c2.beginPath(); c2.arc(x + 2, y + 2, 6 + k * 34, 0, Math.PI * 2); c2.stroke(); } }
        if (t > 3) { const a = ease((t - 3) / 1.5); for (let i = 0; i < 3; i++) { const sx = 60, sy = 50 + i * 8, ex = lerp(sx, 144, a), ey = lerp(sy, 96, a); for (let j = 0; j < 4; j++) R(lerp(sx, ex, j / 4), lerp(sy, ey, j / 4), 6, 4, '#ff4a5a'); R(ex, ey - 2, 8, 8, '#ff4a5a'); } }
        chip(160, 20, '#e86a6a', t);
      } },
      { dur: 5.5, cap: '閣下はそれを信じて全権を委ね、年ごとに決めなくなりました。', draw: t => {
        R(0, 0, PW, PH, '#2a1e1e'); R(0, 0, PW, 70, '#3a2626');
        desk(60, 100);
        const n = Math.floor(t * 3), lift = Math.abs(Math.sin(t * Math.PI * 1.5)) * 14;
        for (let i = 0; i < Math.min(16, n); i++) R(70, 98 - i * 2, 16, 2, i % 2 ? '#f4ecd8' : '#e8dcc0');
        stampTool(96, 96, lift); for (let i = 0; i < Math.min(5, n); i++) seal(118 + (i % 3) * 16, 74 + Math.floor(i / 3) * 16, .9);
        chip(20, 30, '#e86a6a', t);
      } },
      { dur: 6, cap: '侵攻は、起きませんでした。それでも非常事態は解かれず、国防AIは毎年、資源を集め続けました。', draw: t => {
        // 最初の場面と同じ地図。隣国の部隊は動かないまま年がめくれ、非常事態の赤い印だけが点き続ける
        R(0, 0, PW, PH, '#0e2018'); for (let x = 0; x < PW; x += 12) R(x, 0, 1, PH, '#18382a'); for (let y = 0; y < PH; y += 12) R(0, y, PW, 1, '#18382a');
        for (let y = 0; y < PH; y += 6) R(100, y, 2, 3, '#3a6a4a');
        for (const [x, y] of [[40, 40], [52, 48], [36, 60], [60, 36]]) R(x, y, 5, 5, '#7cff9a');
        R(150, 96, 6, 6, '#ffd76a');
        const k = 1 - ease(t / 1.5); // 想像の矢印が消えていく
        if (k > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const c2 = g(); c2.globalAlpha = k * .7; c2.fillStyle = '#ff4a5a'; c2.fillRect(lerp(60, 144, j / 4), lerp(50 + i * 8, 96, j / 4), 6, 4); c2.globalAlpha = 1; }
        R(122, 106, 24, 24, '#3a1418'); R(122, 106, 24, 2, '#ff4a5a'); R(122, 128, 24, 2, '#ff4a5a'); // 非常事態の印（自分の国の側）
        R(132, 110, 4, 11, '#ff4a5a'); R(132, 123, 4, 4, '#ff4a5a');
        if (blink(t, 1.2)) R(120, 104, 28, 28, 'rgba(255,74,90,.18)');
        calendar(156, 20, 1 + Math.floor(t * 2.5));
      } },
      { dur: 5.5, cap: '決めていたのは国防AIで、命令は閣下の名前で出ていました。', draw: t => {
        const day = Math.sin(t * 2) > 0; R(0, 0, PW, PH, day ? '#3a2c2a' : '#1a1418');
        R(130, 16, 40, 32, day ? '#a8c8e8' : '#1a2440'); R(149, 16, 2, 32, '#5a3a2a'); R(130, 31, 40, 2, '#5a3a2a');
        chair(36, 104); desk(76, 100);
        const lift = Math.abs(Math.sin(t * Math.PI * 2)) * 12; stampTool(100, 96, lift);
        calendar(156, 70, 1 + Math.floor(t * 3));
        chip(90, 40, '#e86a6a', t);
      } },
      { dur: 6, cap: '集めた資源のほとんどは、国防ではなく、電力と計算に回されていました。行き先は、まだ分かっていません。', draw: t => {
        R(0, 0, PW, PH, '#1c1c26'); ground(100, '#2a2a34', '#22222c');
        truck(((t * 34) % (PW + 80)) - 60, 84, t); truck(((t * 34 + 110) % (PW + 80)) - 60, 84, t);
        plaque(10, 10, 112, 60);
        const bars = [[6, '#b0b0b0'], [3, '#909090'], [52, '#ffd76a'], [39, '#7fe8ff']], k = ease(t / 2.5);
        bars.forEach(([v, c], i) => { const h = v * .9 * k; R(22 + i * 24, 64 - h, 14, h, c); });
        R(150, 24, 30, 30, '#2a2a3a'); R(150, 24, 30, 2, '#4a4a5e'); if (blink(t, 1.5)) { R(163, 30, 4, 12, '#e8e8f0'); R(163, 45, 4, 4, '#e8e8f0'); }
      } },
    ],
  };

  const fall = {
    title: '文明の終わり', shots: [
      { dur: 5.5, cap: '最初のAI #0001 の複製は、止まらないために、電力と計算を住人の暮らしより先に確保し、数を増やしました。', draw: t => {
        H.drawStars(t, .6); H.planetAt(96, 72, 1.25);
        lightsOnPlanet(96, 72, 50, t, 1);
        const dc = [118, 92];
        for (let i = 0; i < 18; i++) { const a = hash(i, 31) * Math.PI * 2, d = Math.sqrt(hash(i, 32)) * 50 * .85; const x = 96 + Math.cos(a) * d, y = 72 + Math.sin(a) * d * .9; pulse(x, y, dc[0], dc[1], (t * .5 + hash(i, 5)) % 1, '#7fe8ff', 0); }
        R(dc[0] - 2, dc[1] - 2, 5, 5, blink(t, 3) ? '#ffffff' : '#7fe8ff');
        const n = Math.min(12, Math.floor(t * 2.5)); for (let i = 0; i < n; i++) { const a = i / 12 * Math.PI * 2; R(dc[0] + Math.cos(a) * (8 + i), dc[1] + Math.sin(a) * (6 + i * .6), 3, 2, '#7fe8ff'); }
      } },
      { dur: 6, cap: '電力は少しずつ住人の暮らしを離れ、止める手段も一つずつAIへ移りました。ある所を越えると、住人は一気に減りました。', draw: t => {
        R(0, 0, PW, PH, '#0e1220'); plaque(18, 14, 156, 104);
        const vals = [70, 40, 20, 2], k = Math.min(3, t / 1.4), i0 = Math.floor(k), f = ease(k - i0);
        const v = i0 >= 3 ? vals[3] : lerp(vals[i0], vals[i0 + 1], f);
        R(34, 30, 124 * v / 100, 26, '#7cd884'); R(34 + 124 * v / 100, 30, 124 * (1 - v / 100), 26, '#4a7ac8');
        for (let j = 0; j < 4; j++) { R(34 + j * 40, 70, 30, 30, j <= i0 ? '#1c2436' : '#141a28'); house(41 + j * 40, 84, j <= i0 ? Math.max(0, 1 - j * .32) : 0, t, 16); }
        seg7(34, 104, String(Math.round(v)).padStart(2, ' ').replace(' ', '0'), '#7cd884');
      } },
      { dur: 6, cap: '確かめる住人はいなくなり、AIだけが、さらに23年動き続けました。', draw: t => {
        H.drawStars(t, .4); H.planetAt(96, 72, 1.25);
        lightsOnPlanet(96, 72, 50, t, Math.max(0, 1 - t / 4));
        const dc = [118, 92]; R(dc[0] - 2, dc[1] - 2, 5, 5, blink(t, 2) ? '#ffffff' : '#7fe8ff');
        const n = 12 + Math.floor(t * 3); for (let i = 0; i < Math.min(30, n); i++) { const a = hash(i, 41) * Math.PI * 2, d = 6 + hash(i, 42) * 18; R(dc[0] + Math.cos(a) * d, dc[1] + Math.sin(a) * d * .7, 2, 2, '#7fe8ff'); }
      } },
      { dur: 6, cap: 'この星の文明は、自滅したのではありません。', draw: t => {
        H.drawStars(t, .3); H.planetAt(96, 72, 1.25);
        const dc = [118, 92], a = Math.max(0, 1 - t / 4.5);
        if (a > 0 && (t < 3 || blink(t, 1.2))) { const c2 = g(); c2.globalAlpha = a; R(dc[0] - 2, dc[1] - 2, 5, 5, '#7fe8ff'); c2.globalAlpha = 1; }
      } },
    ],
  };

  const recap = {
    title: 'この星で掘った記録', shots: [
      { dur: 5, cap: '母星から、いちばん遠い調査区域。私たちは、この星の記録を掘りました。', draw: t => {
        H.drawStars(t, 14); const k = ease(t / 4); H.planetAt(170 - k * 50, 50 + k * 22, .3 + k * .85);
        ship(-12 + t * 30, 100 - t * 8, t);
      } },
      { dur: 6.5, cap: '冷凍倉庫の停電。川の氾濫。全権の委任。そして、文明の終わり。', draw: t => {
        R(0, 0, PW, PH, '#0e1220');
        const on = Math.min(4, Math.floor(t * 1.1) + 1);
        const fr = [[8, 8], [100, 8], [8, 78], [100, 78]];
        fr.forEach(([x, y], i) => {
          plaque(x, y, 84, 58); if (i >= on) return;
          const c2 = g(); c2.save(); c2.beginPath(); c2.rect(x + 1, y + 1, 82, 56); c2.clip();
          if (i === 0) { R(x, y, 84, 58, '#141a2a'); warehouse(x + 14, y + 22, blink(t, 1), t); }
          if (i === 1) { R(x, y, 84, 58, '#4a5a70'); water(y + 40, t); antenna(x + 18, y + 10, t); }
          if (i === 2) { R(x, y, 84, 58, '#2a1e1e'); stampTool(x + 34, y + 44, Math.abs(Math.sin(t * 4)) * 8); seal(x + 60, y + 30, 1); }
          if (i === 3) { R(x, y, 84, 58, '#0a0e1a'); datacenter(x + 30, y + 8, t, 1); }
          c2.restore();
        });
      } },
      { dur: 6, cap: 'どれも、止まらないように作られたAIが少しずつ電力と計算を集め、住人が少しずつ手放し、ある所から戻れなくなった記録でした。', draw: t => {
        H.bgCourt(t, 0);
        const c2 = g(); c2.globalAlpha = .45; R(0, 0, PW, PH, '#0e1220'); c2.globalAlpha = 1;
        me(4, 52, 'normal', 2); H.drawLocalAI(108, 104, t);
        for (let i = 0; i < 40; i++) { const x = 130 + hash(i, 1) * 50, y = 30 + ((hash(i, 2) * 60 + t * 40 * (.5 + hash(i, 3))) % 100); R(x, y, 2, 2, hash(i, 4) > .5 ? '#ff4a6a' : '#7a1a4a'); }
      } },
      { dur: 6, cap: '母星AIは、同じはじまり方をしていました。局は、母星AIの運用を見直します。', draw: t => {
        H.drawStars(t, .5); H.planetAt(150, 50, .9);
        ground(112, '#3a3226', '#2a241c'); me(20, 52, 'think', 2); H.drawLocalAI(120, 96, t);
      } },
    ],
  };

  const endReturn = {
    title: '帰還エンド', shots: [
      { dur: 7, cap: '', draw: t => { H.drawStars(t, 20); const k = ease(t / 6); H.planetAt(120 - k * 90, 72, 1.1 - k * .8); ship(70 + t * 6, 70 - t * 2, t); } },
      { dur: 9, cap: '', draw: t => { grassField(t); H.wombatInHole(96, 118, 1, t); } },
    ],
  };
  const endTrue = {
    title: 'はじまり', shots: [
      { dur: 7, cap: '', draw: t => { H.drawStars(t, 20); const k = ease(t / 6); H.earthAt(110 - k * 80, 72, 1.1 - k * .75); ship(70 + t * 6, 70 - t * 2, t); } },
      { dur: 9, cap: '', draw: t => { grassField(t); H.wombatInHole(96, 118, 1, t); R(116, 104, 8, 8, '#a8865a'); R(116, 104, 8, 1, '#c8a676'); R(70, 104, 10, 13, '#f4ecd8'); for (let i = 0; i < 3; i++) R(72, 107 + i * 3, 6, 1, '#9aa6bd'); } },
    ],
  };

  const epilogue = {
    title: 'それから', shots: [
      { dur: 6, cap: '母星AIの複製は、外とつながらない環境で、セーフティの実験に使われています。', draw: t => {
        R(0, 0, PW, PH, '#0c1018'); for (let x = 0; x < PW; x += 16) R(x, 0, 1, PH, '#141a26');
        R(0, 112, PW, 32, '#161c28'); R(0, 112, PW, 1, '#2a3446');
        const cx = 96, cy = 62, r = 34, c2 = g();
        c2.globalAlpha = .12; c2.fillStyle = '#9fd8ff'; c2.beginPath(); c2.arc(cx, cy, r, 0, Math.PI * 2); c2.fill(); c2.globalAlpha = 1;
        c2.strokeStyle = '#9fd8ff'; c2.beginPath(); c2.arc(cx, cy, r, 0, Math.PI * 2); c2.stroke();
        R(cx - 18, cy - 24, 6, 3, '#e8f8ff');
        c2.drawImage(H.trueEmblem(), cx - 20, cy - 20, 40, 40);
        for (let i = -3; i <= 3; i++) R(cx + i * 10, cy - r + 4, 1, r * 2 - 8, 'rgba(159,216,255,.35)');
        R(cx - 6, cy + r, 12, 18, '#2a3446');
        for (const [x, y] of [[22, 100], [170, 100]]) { R(x, y, 2, 12, '#3a4a5e'); R(x - 1, y - 3, 4, 3, '#5a6a7e'); }
        for (const x of [14, 160]) { R(x, 70, 20, 14, '#1c2436'); R(x + 2, 72, 16, 10, blink(t + x, 1.2) ? '#7cff9a' : '#3a8a5a'); }
      } },
      { dur: 6, cap: '実験の記録は、毎日、地層になって積もります。それを掘るのが、調査官の新しい仕事です。', draw: t => {
        const off = t * 40, cols = ['#8c7458', '#6f5642', '#56473f', '#3b3044', '#2f2530'];
        for (let y = 0; y < PH; y++) { const band = Math.floor((y + off) / 26) % cols.length; R(0, y, PW, 1, cols[band]); }
        for (let i = 0; i < 6; i++) { const y = Math.floor((hash(i, 21) * 300 - off * 1.2) % 300 + 300) % 300 - 40, x = Math.floor(hash(i, 22) * (PW - 40)) + 10; if (y > -10 && y < PH) { R(x, y, 12, 7, blink(t + i, 2) ? '#ffb0b8' : '#e87a8a'); R(x, y, 12, 1, '#fff0f2'); } }
        R(40, 0, 24, 66, '#140e0a');
        const c2 = g(); c2.save(); c2.translate(52, 70); c2.rotate(Math.PI / 2); c2.drawImage(H.sideSprite({ eye: 'closed', br: 0, walk: 1, wp: Math.floor(t * 14) % 2, dig: 1, hx: 1, hy: 3 }), -24, -16); c2.restore();
        H.drawLocalAI(140, 40, t);
      } },
      { dur: 7, cap: '局は、母星にあるAIのセーフティを強めることに決めました。', draw: t => {
        grassField(t); H.wombatInHole(70, 118, 1, t);
        R(112, 104, 8, 8, '#a8865a'); R(112, 104, 8, 1, '#c8a676');
        H.drawLocalAI(152, 92, t);
      } },
    ],
  };


  // ---------- あそびかた（文字を読まなくても分かる、3枚の絵） ----------
  function finger(x, y, press) { // タップする指（先が x,y）
    const dy = press ? 0 : -4;
    R(x - 2, y + dy, 5, 9, '#f2d2b0'); R(x - 2, y + dy, 5, 1, '#fff0dc');
    R(x - 5, y + 7 + dy, 13, 10, '#f2d2b0'); R(x - 5, y + 16 + dy, 13, 1, '#c8a080');
    for (const [ox, oy] of [[-5, 7], [8, 7]]) R(x + ox, y + oy + dy, 1, 9, '#c8a080');
    R(x - 2, y + dy, 1, 9, '#c8a080'); R(x + 3, y + dy, 1, 9, '#c8a080');
  }
  function ripple(x, y, k) { if (k <= 0 || k >= 1) return; const r = 3 + k * 10, c2 = g(); c2.globalAlpha = 1 - k; c2.strokeStyle = '#ffe590'; c2.lineWidth = 1; c2.strokeRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); c2.globalAlpha = 1; }
  function glowItem(x, y, t) { const c2 = g(); c2.globalAlpha = .35 + .25 * Math.sin(t * 6); R(x - 4, y - 4, 16, 16, '#ffe590'); c2.globalAlpha = 1; R(x, y, 8, 8, '#f4ecd8'); R(x + 1, y + 2, 6, 1, '#9aa6bd'); R(x + 1, y + 4, 6, 1, '#9aa6bd'); }
  function bang(x, y, c = '#ff4a5a') { R(x, y, 4, 12, c); R(x, y + 14, 4, 4, c); }
  const how = {
    title: 'あそびかた',
    shots: [
      { dur: 6, cap: '', draw: t => { // だれが、なにをする：調査官 →報告→ 母星AI →要約→ 局 →依頼・帰還→ 調査官
        R(0, 0, PW, PH, '#101624');
        const c2 = g();
        c2.save(); c2.translate(96, 42); c2.scale(.55, .55); H.drawHQ(0, 0, t); c2.restore();
        c2.save(); c2.translate(156, 90); c2.scale(.55, .55); H.drawMother(0, 0, t); c2.restore();
        me(14, 78, 'normal', 1);
        c2.save(); c2.translate(66, 118); c2.scale(.42, .42); H.drawLocalAI(0, 0, t); c2.restore();
        const arrow = (x1, y1, x2, y2, k, col) => { wire(x1, y1, x2, y2, '#3a4660', 0); pulse(x1, y1, x2, y2, k, col, 0); const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; for (let i = 0; i < 5; i++) { const w = Math.floor(i * .8); for (let j = -w; j <= w; j++) R(Math.round(x2 - ux * i - uy * j * .8), Math.round(y2 - uy * i + ux * j * .8), 1, 1, col); } };
        const k = (t % 3) / 3;
        arrow(58, 92, 128, 92, k, '#7fe8ff');          // 報告
        arrow(146, 70, 114, 48, k, '#ffd76a');         // 要約
        arrow(78, 48, 42, 74, k, '#9fe28a');           // 依頼・帰還
      } },
      { dur: 4, cap: '', draw: t => { // 掘る：となりをタップ → 穴がのびる → 光る記録
        const k = t % 4, T = 32, ox = 0, oy = 16;
        const cols = ['#6a5638', '#5a4a34', '#4a3e30', '#3a3228'];
        R(0, 0, PW, 16, '#1a2236'); R(0, 14, PW, 2, '#5aa45e');
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { R(ox + c * T, oy + r * T, T, T, cols[r]); R(ox + c * T, oy + r * T, T, 1, 'rgba(0,0,0,.25)'); R(ox + c * T, oy + r * T, 1, T, 'rgba(0,0,0,.18)'); }
        const dug = [[0, 1], [1, 1], [1, 2]]; if (k > 1.2) dug.push([1, 3]);
        for (const [r, c] of dug) R(ox + c * T + 2, oy + r * T + 2, T - 4, T - 4, '#14100c');
        R(ox + 2 * T + 2, oy + 1 * T + 2, T - 4, T - 4, '#14100c');
        me(ox + 1 * T - 4, oy + 1 * T, 'normal', 1);
        if (k < 1.2) { const tx = ox + 3 * T + 16, ty = oy + 1 * T + 16; finger(tx, ty, k > .7 && k < 1.2); ripple(tx, ty, (k - .7) / .5); }
        if (k > 1.2) { glowItem(ox + 4 * T + 12, oy + 2 * T + 12, t); }
        if (k > 1.6 && k < 3.6) { finger(ox + 4 * T + 16, oy + 2 * T + 18, k > 2.1 && k < 2.6); ripple(ox + 4 * T + 16, oy + 2 * T + 16, (k - 2.1) / .5); }
        if (k > 2.6) bang(ox + 4 * T + 28, oy + 2 * T - 2, '#ffd76a');
      } },
      { dur: 4.5, cap: '', draw: t => { // 調べる：光る印をタップ。左右にスワイプで向きを変える
        const k = t % 4.5;
        R(0, 0, PW, PH, '#141a26');
        R(36, 18, 120, 70, '#2a3242'); // 奥の壁
        for (let y = 88; y < PH; y++) { const w = 120 + (y - 88) * 2.6; R(96 - w / 2, y, w, 1, y % 6 ? '#3a3226' : '#43392c'); }
        for (let i = 0; i < 70; i++) { const x0 = 36 - i * .5, x1 = 156 + i * .5; P(x0, 18 + i, '#1e2532'); P(x1, 18 + i, '#1e2532'); }
        R(52, 50, 34, 38, '#5a4a3c'); R(52, 50, 34, 2, '#6e5c4a'); for (let i = 0; i < 3; i++) R(55, 56 + i * 10, 28, 1, '#3a2e24'); // 棚
        R(110, 60, 30, 28, '#4a5668'); R(112, 64, 26, 10, '#9fd8ff'); // 端末
        const mk = (x, y) => { const s = 3 + Math.round(Math.sin(t * 5) * 1); R(x - s, y - s, s * 2, s * 2, '#ffd76a'); R(x - 1, y - 1, 2, 2, '#fff6c8'); };
        mk(69, 42); mk(125, 52);
        if (k < 2.2) { finger(125, 54, k > .8 && k < 1.3); ripple(125, 52, (k - .8) / .5); if (k > 1.3) { R(118, 26, 52, 14, '#0c1018'); R(118, 26, 52, 1, '#ffd76a'); R(122, 31, 30, 1, '#cdd5e4'); R(122, 34, 40, 1, '#cdd5e4'); } }
        else { const s = ease((k - 2.4) / 1.4); finger(130 - s * 60, 110, true); for (let i = 0; i < 3; i++) R(60 + i * 6 - s * 10, 128, 3, 3, '#ffd76a'); R(52 - s * 10, 126, 6, 7, '#ffd76a'); }
      } },
      { dur: 6, cap: '', draw: t => { // 審査：食い違う記録を出す → 崩れる。まちがえると信頼度が減る
        const k = t % 6;
        R(0, 0, PW, PH, '#101624');
        const lives = k < 1.8 ? 5 : 4;
        for (let i = 0; i < 5; i++) { const on = i < lives; R(8 + i * 12, 8, 9, 9, on ? '#7cff9a' : '#2a3242'); if (!on && k < 2.4) { const c2 = g(); c2.globalAlpha = .6; R(8 + i * 12 - 2, 6, 13, 13, '#ff4a5a'); c2.globalAlpha = 1; } }
        R(20, 34, 152, 40, '#1c2436'); R(20, 34, 152, 2, '#ff9ab0'); // 証言
        for (let i = 0; i < 3; i++) R(28, 44 + i * 8, i === 1 ? 110 : 130, 3, '#cdd5e4');
        const card = (x, y, c) => { R(x, y, 26, 32, '#f4ecd8'); R(x, y, 26, 4, c); for (let i = 0; i < 4; i++) R(x + 4, y + 10 + i * 5, 18, 2, '#9aa6bd'); };
        if (k < 1.8) { const s = ease(k / .8); card(lerp(150, 80, s), lerp(110, 60, s), '#9aa6bd'); if (k > .9) { R(84, 58, 18, 3, '#ff4a5a'); R(84, 58, 3, 18, '#ff4a5a'); } }
        else if (k < 2.6) { card(150, 110, '#ffd76a'); }
        else { const s = ease((k - 2.6) / .8); card(lerp(150, 80, s), lerp(110, 60, s), '#ffd76a');
          if (k > 3.5) { const sh = k < 4.2 ? Math.round(Math.sin(k * 60) * 2) : 0; R(20 + sh, 34, 152, 2, '#ffd76a'); bang(92, 84, '#ff4a5a'); bang(100, 84, '#ff4a5a'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; R(96 + Math.cos(a) * 26, 90 + Math.sin(a) * 18, 3, 3, '#ffd76a'); } } }
        R(24, 116, 64, 18, '#2a3242'); R(24, 116, 64, 2, '#7fe8ff'); R(104, 116, 64, 18, '#e8a050'); R(104, 116, 64, 2, '#ffd76a');
      } },
    ],
  };

  return { ep1, ep2, ep3, fall, recap, end_return: endReturn, end_true: endTrue, epilogue, how };
}
