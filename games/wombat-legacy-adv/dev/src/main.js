// ウォンバット☆レガシーアドベンチャー（試作中）エンジン
// 物語のデータは story.js、3Dの場所は scenes3d.js、ウォンバットのドット絵は sprites.js（kami-wombat から）。
import anime from 'animejs/lib/anime.es.js';
import { WebGLRenderer, Raycaster, Vector2, Vector3 } from 'three';
import { PAL, renderWombat, renderFront, hash } from './sprites.js';
import { buildScene, GLW, GLH } from './scenes3d.js';
import { EVID, MAPS, ITEMS, HOTS, ROUNDS, EPISODES, EP_TITLES, FILES, AICOM, ROOMS } from './story.js';
import { makeBgm } from './music.js';
import { makeAnims } from './anims.js';

// ================= 基本 =================
const PW = 192, PH = 144;
const SAVE_KEY = 'wlegacy_save_v2', CLEAR_KEY = 'wlegacy_clear_v1', SET_KEY = 'wlegacy_settings_v1', GAL_KEY = 'wlegacy_gallery_v1';
const $ = id => document.getElementById(id);
const stage = $('stage'), px = $('px'), glc = $('gl'), fx = $('fx');
let ctx = px.getContext('2d'); // あそびかたの絵を描くときだけ、一時的に別のキャンバスへ切り替える
px.width = PW; px.height = PH; ctx.imageSmoothingEnabled = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const now = () => performance.now() / 1000;
function fit() {
  const w = Math.min($('app').clientWidth, 480);
  // 上のバー＋会話の欄とボタン＋中央の欄（証言4つほど）を引いた残りを、ゲーム画面に使う。760px未満は CSS で会話の欄を詰めている
  const rest = innerHeight < 760 ? 44 + 166 + 140 : 53 + 206 + 120;
  const s = Math.max(1, Math.min(w / PW, 3, (innerHeight - rest) / PH));
  stage.style.width = Math.floor(PW * s) + 'px';
  stage.style.height = Math.floor(PH * s) + 'px';
}
addEventListener('resize', fit); fit();

// ================= 保存 =================
let S = null;
function newState(ep = 1) {
  const s = { v: 3, ep, si: 0, ev: [], digs: {}, seen: {}, flags: {}, gauge: 5, fails: 0, whView: {}, where: 'dig', round: null, log: [] };
  for (const [id, e] of Object.entries(EVID)) if (e.ep < ep) s.ev.push(id);  // 話を選んで始めるときは、前の話の証拠を持っている
  return s;
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!s) return null;
    if (s.v === 2) { // 第4話の流れを組み直した版：途中の位置を新しい流れに合わせる
      if (s.ep === 4 && s.si >= 8) s.si = { 8: 9, 9: 10, 10: 15, 11: 16, 12: 17, 13: 18 }[s.si] ?? 7;
      s.v = 3;
    }
    // 第4話の2つめの地層に証拠「止めようとした住人の記録」を足した。前のセーブで先へ進んでいれば持たせる
    if (s.v === 3 && s.ep === 4 && s.si >= 5 && Array.isArray(s.ev) && !s.ev.includes('resist')) s.ev.push('resist');
    return s.v === 3 ? s : null;
  } catch (e) { return null; }
}
function cleared() { try { return JSON.parse(localStorage.getItem(CLEAR_KEY)) || []; } catch (e) { return []; } }
function markCleared(ep) { const c = cleared(); if (!c.includes(ep)) c.push(ep); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(c)); } catch (e) { } }

// ================= 設定 =================
const reduceOS = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const SET = Object.assign({ speed: 1, auto: 0, vol: 2, bgm: 2, view: reduceOS ? 'cut' : 'smooth', calm: reduceOS ? 1 : 0, vib: 1 },
  (() => { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) { return {}; } })());
function saveSet() { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (e) { } }
const SPEEDS = [45, 26, 12, 0], VOLS = [0, .35, .7, 1];

// ================= 音（ブラウザ内で合成。音声ファイルは使わない） =================
const AU = { c: null, master: null, noise: null };
function audioUnlock() {
  if (!AU.c) {
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AU.c = new C(); AU.master = AU.c.createGain(); AU.master.connect(AU.c.destination);
      const len = AU.c.sampleRate * .5, b = AU.c.createBuffer(1, len, AU.c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      AU.noise = b;
    } catch (e) { return; }
  }
  if (AU.c.state === 'suspended') AU.c.resume().then(() => bgm.resume()); else bgm.resume();
}
document.addEventListener('pointerdown', audioUnlock, true);
// タブを切り替えたり画面を消したりしたら、音を止める。戻ったら再開する
document.addEventListener('visibilitychange', () => {
  if (!AU.c) return;
  if (document.hidden) { if (AU.c.state === 'running') AU.c.suspend().catch(() => { }); }
  else if (AU.c.state === 'suspended') AU.c.resume().then(() => bgm.resume()).catch(() => { });
});
function tone(f, dur, o = {}) {
  const c = AU.c, v = (o.vol || .06) * VOLS[SET.vol]; if (!c || !v) return;
  const t = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain();
  os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t);
  if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  os.connect(g); g.connect(AU.master); os.start(t); os.stop(t + dur + .03);
}
function hiss(dur, o = {}) {
  const c = AU.c, v = (o.vol || .12) * VOLS[SET.vol]; if (!c || !v || !AU.noise) return;
  const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 800, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(t); s.stop(t + dur + .02);
}
const SE = {
  blip(who, soft) {
    const f = { me: 520, ai: 880, mother: 300, report: 640 }[who] || 600;
    tone(f, .035, { type: who === 'mother' ? 'sine' : who === 'ai' ? 'triangle' : 'square', vol: (who === 'mother' ? .07 : .03) * (soft ? .5 : 1) });
  },
  tick() { tone(1250, .025, { type: 'triangle', vol: .03 }); },
  dig() { hiss(.13, { f: 650, vol: .2 }); tone(150, .11, { to: 55, type: 'sine', vol: .14 }); },
  crack() { hiss(.05, { type: 'highpass', f: 2400, vol: .07 }); tone(320, .03, { vol: .02 }); },
  rock() { tone(95, .12, { vol: .05 }); tone(75, .14, { vol: .05, at: .08 }); },
  get() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, { at: i * .07, vol: .05 })); },
  present() { hiss(.5, { f: 3200, to: 300, vol: .14 }); [392, 523, 659].forEach(f => tone(f, .6, { type: 'sawtooth', vol: .035 })); tone(98, .45, { vol: .06 }); },
  bad() { tone(170, .4, { type: 'sawtooth', to: 70, vol: .07 }); },
  glitch() { for (let i = 0; i < 5; i++) tone(200 + Math.random() * 900, .04, { at: i * .05, vol: .03 }); },
  banner() { tone(660, .09, { vol: .05 }); tone(880, .16, { vol: .05, at: .1 }); },
  whoosh() { hiss(.4, { type: 'bandpass', f: 380, to: 1300, vol: .05 }); },
  scan() { tone(180, 1.4, { type: 'sine', to: 900, vol: .04 }); hiss(1.4, { type: 'bandpass', f: 300, to: 3000, vol: .03 }); },
  wipe() { hiss(.45, { type: 'bandpass', f: 1600, vol: .05 }); },
  send() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, { at: i * .09, type: 'triangle', vol: .05 })); },
  earth() { [262, 330, 392, 523].forEach((f, i) => tone(f, 2.4, { at: i * .25, type: 'sine', vol: .045 })); },
};
const bgm = makeBgm(() => AU.c, () => AU.master, () => AU.noise, () => VOLS[SET.bgm] * .8);
function music(name) { bgm.play(name); }
function vibrate(ms) { if (SET.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } }

// ================= ウォンバット（kami-wombat のドット絵） =================
const WB = { t: 0, blink: 0, blinkCD: 2, face: 'normal', talk: false, pose: { sq: 0, bob: 0 } };
function goggles(R, out) {
  const P = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < R.W && y < R.H) out[y * R.W + x] = col; };
  const M = (x, y) => x >= 0 && y >= 0 && x < R.W && y < R.H && !!R.img[y * R.W + x];
  for (let x = 7; x <= 33; x++) if (M(x, 7)) P(x, 7, '#3a2a22');
  for (const gx of [14, 23]) for (let y = 5; y <= 9; y++) for (let x = 0; x <= 4; x++) {
    const e = y === 5 || y === 9 || x === 0 || x === 4;
    P(gx + x, y, e ? '#8a6a30' : (x + y) % 3 ? '#9fd8e8' : '#e8f8ff');
  }
}
function frontImg(o) { const R = renderFront(o), out = R.img.map(c => c ? PAL[c] : null); goggles(R, out); return { W: R.W, H: R.H, img: out }; }
function sideImg(o) { const R = renderWombat(o); return { W: R.W, H: R.H, img: R.img.map(c => c ? PAL[c] : null) }; }
function drawImg(c, I, x, y, s = 1) {
  for (let j = 0; j < I.H; j++) for (let i = 0; i < I.W; i++) { const col = I.img[j * I.W + i]; if (!col) continue; c.fillStyle = col; c.fillRect(x + i * s, y + j * s, s, s); }
}
// 描いたドット絵は形ごとに焼いて使い回す（毎フレーム描き直さない）
const spriteCache = new Map();
function cached(key, make) {
  let c = spriteCache.get(key);
  if (!c) {
    const I = make(); c = document.createElement('canvas'); c.width = I.W; c.height = I.H; drawImg(c.getContext('2d'), I, 0, 0, 1);
    spriteCache.set(key, c); if (spriteCache.size > 300) spriteCache.delete(spriteCache.keys().next().value);
  }
  return c;
}
const q = (v, step) => Math.round((v || 0) / step) * step;
const frontKey = o => ['f', o.eye, o.blush | 0, o.chew | 0, o.ear | 0, o.br, o.sq, o.bob | 0].join('|');
const frontSprite = o => cached(frontKey(o), () => frontImg(o));
const sideSprite = o => cached(['s', o.eye, o.br, o.walk | 0, o.wp | 0, o.bob | 0, o.dig | 0, o.hx | 0, o.hy | 0].join('|'), () => sideImg(o));
function blit(c, cv, x, y, s = 1, flip = false) {
  if (!flip) { c.drawImage(cv, Math.round(x), Math.round(y), cv.width * s, cv.height * s); return; }
  c.save(); c.translate(Math.round(x) + cv.width * s, Math.round(y)); c.scale(-1, 1); c.drawImage(cv, 0, 0, cv.width * s, cv.height * s); c.restore();
}
function frontOpts(face) {
  const o = { eye: 'open' };
  if (face === 'happy') { o.eye = 'happy'; o.blush = 1; }
  else if (face === 'think') o.eye = 'half';
  else if (face === 'sleepy') o.eye = 'closed';
  else if (face === 'shock') o.ear = 1;
  if (WB.blink > 0 && o.eye === 'open') o.eye = 'closed';
  o.br = q(.5 * Math.sin(WB.t * 2.6), .25);
  if (WB.talk) o.chew = Math.floor(WB.t * 8) % 2;
  o.sq = q(WB.pose.sq, .02); o.bob = Math.round(WB.pose.bob);
  return o;
}
function pop(amount = .12) { anime.remove(WB.pose); anime({ targets: WB.pose, sq: [0, amount, -amount / 2, 0], bob: [0, -2, 0], duration: 420, easing: 'steps(4)' }); }

// ================= 場面の描画 =================
let mode = 'none';       // title / space / court / dig / wh / none
let speaker = 'me';
function pset(x, y, col) { ctx.fillStyle = col; ctx.fillRect(x | 0, y | 0, 1, 1); }
function baked(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c; }
let planetCv = null, earthCv = null, strataCv = null, courtCv = null, earthA = 0;
const PCX = 150, PCY = 62, PR = 40;
function bgSpace(t) {
  ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(hash(i, 1) * PW), y = Math.floor(hash(i, 2) * PH);
    if (hash(i, Math.floor(t * 2 + i)) > .15) pset(x, y, hash(i, 3) > .7 ? '#ffffff' : '#7f8db0');
  }
  if (!planetCv) planetCv = baked(PW, PH, g => drawPlanet(g, false));
  ctx.drawImage(planetCv, 0, 0);
  if (earthA > 0) {
    if (!earthCv) earthCv = baked(PW, PH, g => drawPlanet(g, true));
    ctx.globalAlpha = earthA; ctx.drawImage(earthCv, 0, 0); ctx.globalAlpha = 1;
  }
}
// 第4話の最後で明かす星の姿（正射図法。大陸の形は大まかな折れ線）
const LAND = [
  [[113.5, -22], [114, -26], [115, -34], [117.9, -35], [123, -34], [129, -31.6], [131, -31.5], [134, -32.5], [137.7, -35.6], [138.5, -34.5], [140, -37.8], [144, -38.4], [147, -38], [150, -37.5], [151.3, -33.8], [153, -31], [153.6, -28], [153, -25], [150.8, -22.5], [149, -20], [146.3, -18.5], [145.4, -15], [143.5, -14], [142.5, -10.7], [141.6, -12.6], [141.5, -15.5], [140.8, -17.4], [139, -17], [137, -15.8], [135.5, -14.7], [136.8, -12.2], [132.6, -11.5], [131, -12.2], [129.5, -14.9], [127.8, -14], [126, -14], [124.4, -16.3], [122.2, -17.9], [121, -19.5], [118.8, -20.3], [116.7, -20.6], [114.6, -21.8]],
  [[144.6, -40.7], [148.3, -40.9], [148.3, -42.2], [147, -43.6], [146, -43.5], [145.2, -42.2]],
  [[131, -1.5], [134, -0.9], [138, -1.6], [141, -2.6], [145, -4.3], [147.5, -6.1], [148, -8], [150.5, -10.4], [147, -10.2], [144, -7.8], [141, -9.2], [138, -8.2], [137.6, -5], [134, -4], [132, -3]],
  [[109, 1.5], [111, 2.5], [113, 3.2], [115.5, 5.4], [117.3, 6.9], [119, 5], [118, 1], [116.5, -1.5], [116, -3.8], [114, -3.5], [111, -3], [110, -1.5]],
  [[95.3, 5.6], [98, 4], [100.5, 1], [103.7, -1.5], [106, -4], [105, -5.8], [103, -4.5], [101, -2.5], [98.7, 1], [96.5, 3.5]],
  [[105.2, -6.8], [108, -6.3], [111, -6.5], [114.4, -7.7], [114.5, -8.7], [111, -8.2], [108, -7.8], [106, -7.4]],
  [[119.5, -5.5], [120.5, -2], [121, 1.2], [124.5, 1.5], [122.5, -1], [121.8, -4.8], [120.8, -5.6]],
  [[120, 18.5], [122.2, 18.5], [122, 14], [124, 12.5], [126, 8], [125.4, 6], [123, 7.5], [121.8, 11.5], [120.5, 14.5]],
  [[172.7, -34.4], [175, -36.8], [178.5, -37.7], [177, -39.3], [175, -41.5], [174.2, -41.3], [172.7, -40.5], [171.5, -41.8], [170.5, -43.5], [168.3, -46.6], [166.5, -46], [168, -44], [171, -42], [172.5, -40.5], [173.5, -39], [174.6, -36.8]],
  [[130.5, 31.3], [131.8, 33.9], [135, 34], [137, 34.6], [139.8, 35], [140.8, 38], [141.5, 41.4], [140, 40.5], [139.5, 38], [137, 37], [135.5, 35.6], [132.5, 35.4], [130.9, 34.2], [129.6, 33.2]],
  [[97.5, 16.5], [98.5, 8], [100.4, 6.5], [101.2, 2.9], [103.5, 1.3], [104, 1.5], [103.4, 4.5], [102, 6.2], [100.5, 8.5], [100, 13.5], [102.5, 12.5], [105, 8.6], [106.6, 10.3], [109, 11.5], [109.2, 14], [108, 16], [106.5, 17.8], [106.8, 20.7], [108, 21.5], [110, 21], [110.4, 20.3], [111.5, 21.5], [117, 23], [120, 26.5], [122, 30], [121, 32], [119.5, 35], [122.5, 37], [121.5, 40.5], [118, 39.2], [121, 41], [124, 40], [126, 37.5], [126.5, 34.5], [129, 35.2], [129.5, 37], [128, 38.5], [130, 42.5], [135, 43.5], [138, 46], [141, 52], [141, 60], [100, 60], [90, 30], [92, 22], [94, 16]],
];
function inPoly(lon, lat, P) { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) ins = !ins; } return ins; }
function drawPlanet(g, earth) {
  const P = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const lat0 = -15 * Math.PI / 180, lon0 = 132 * Math.PI / 180;
  for (let y = -PR; y <= PR; y++) for (let x = -PR; x <= PR; x++) {
    if (x * x + y * y > PR * PR) continue;
    const lit = (-(x) - y * .6) / PR;
    if (!earth) {
      const band = Math.sin((y + PCY) * .35 + Math.sin(x * .08) * 1.5);
      let col = lit > .35 ? '#a49c8e' : lit > -.2 ? '#7d766b' : lit > -.6 ? '#4f4a44' : '#2c2926';
      if (band > .85 && lit > -.4) col = lit > .2 ? '#b8b0a2' : '#8a8378';
      P(PCX + x, PCY + y, col); continue;
    }
    const X = x / PR, Y = -y / PR, rho = Math.hypot(X, Y), c = Math.asin(Math.min(1, rho));
    const lat = rho < 1e-6 ? lat0 : Math.asin(Math.cos(c) * Math.sin(lat0) + Y * Math.sin(c) * Math.cos(lat0) / rho);
    const lon = lon0 + Math.atan2(X * Math.sin(c), rho * Math.cos(c) * Math.cos(lat0) - Y * Math.sin(c) * Math.sin(lat0));
    const la = lat * 180 / Math.PI, lo = lon * 180 / Math.PI;
    let k = -1; for (let i = 0; i < LAND.length; i++) if (inPoly(lo, la, LAND[i])) { k = i; break; }
    let col;
    const sh = lit > .35 ? 0 : lit > -.2 ? 1 : lit > -.6 ? 2 : 3;
    if (k < 0) col = ['#3a78b8', '#2a5f98', '#1d4676', '#122c4c'][sh];
    else if (k === 0) col = ['#d0a868', '#b08850', '#80623c', '#4c3a24'][sh];
    else col = ['#7aa85a', '#5e8a46', '#426434', '#283c20'][sh];
    if (la < -62) col = ['#f0f4f8', '#d8e0e8', '#a8b4c0', '#606c78'][sh];
    const cl = Math.sin(lo * .09 + la * .21) + Math.sin(la * .37 - lo * .05 + 1.3) * .8;  // 雲はゆるい帯にする
    if (cl > 1.45 && sh < 3) col = sh < 2 ? '#eef4fa' : '#b8c4d0';
    P(PCX + x, PCY + y, col);
  }
}
let courtRedCv = null;
function bgCourt(t, scroll = 0) {
  const red = motherForm === 'true';
  if (!courtCv) courtCv = baked(PW, PH, c => { const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#16233a'); g.addColorStop(1, '#0c1322'); c.fillStyle = g; c.fillRect(0, 0, PW, PH); });
  if (!courtRedCv) courtRedCv = baked(PW, PH, c => { const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#3a1020'); g.addColorStop(1, '#12060c'); c.fillStyle = g; c.fillRect(0, 0, PW, PH); });
  ctx.drawImage(red ? courtRedCv : courtCv, 0, 0);
  ctx.fillStyle = red ? '#5a1a30' : '#1f3352';
  const o = (Math.floor(t * 8) - scroll) % 12;
  for (let x = -12 + ((o % 12) + 12) % 12; x < PW; x += 12) ctx.fillRect(x, 0, 1, PH);
  for (let y = 0; y < PH; y += 12) ctx.fillRect(0, y, PW, 1);
}
function bgStrata(t) {
  if (!strataCv) strataCv = baked(PW, PH, g => {
    const cols = ['#5a4636', '#4a3a2e', '#3c2f26', '#2f2530', '#241d2a'];
    for (let y = 0; y < PH; y++) { const band = Math.min(cols.length - 1, Math.floor((y + Math.sin(y * .2) * 2) / 30)); g.fillStyle = cols[band]; g.fillRect(0, y, PW, 1); }
    for (let i = 0; i < 160; i++) { g.fillStyle = hash(i, 7) > .5 ? '#6e5a48' : '#1c1620'; g.fillRect(Math.floor(hash(i, 9) * PW), Math.floor(hash(i, 8) * PH), 1, 1); }
  });
  ctx.drawImage(strataCv, 0, 0);
  for (let i = 0; i < 6; i++) { const x = Math.floor(hash(i, 21) * PW), y = 40 + Math.floor(hash(i, 22) * 90); if ((Math.floor(t * 3) + i) % 4) pset(x, y, '#9fe0ff'); }
}
const motherCv = {};
let glitchUntil = 0, motherForm = 'normal', crumbs = [];
let trueCv = null;
function trueEmblem() { // 豹変した母星AI：赤く尖った紋章
  if (!trueCv) trueCv = baked(80, 80, g => {
    const o = 40;
    [34, 25, 16].forEach((r, k) => {
      g.fillStyle = ['#ff4a6a', '#c02a5a', '#7a1a4a'][k];
      for (let i = 0; i <= r; i++) { const j = (i % 6 < 2) ? 2 : 0; g.fillRect(o + i, o - r + i - j, 1, 1); g.fillRect(o + r - i + j, o + i, 1, 1); g.fillRect(o - i, o + r - i + j, 1, 1); g.fillRect(o - r + i - j, o - i, 1, 1); }
    });
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillStyle = '#ff8aa0'; for (let d = 18; d < 30; d++) g.fillRect(Math.round(o + Math.cos(a) * d), Math.round(o + Math.sin(a) * d), 1, 1); }
    g.fillStyle = '#ffffff'; g.fillRect(o - 3, o - 3, 6, 6); g.fillStyle = '#ff2a4a'; g.fillRect(o - 1, o - 1, 2, 2);
  });
  return trueCv;
}
function motherGlitch(sec = .8) { glitchUntil = now() + sec; SE.glitch(); }
function drawMother(cx, cy, t) {
  if (motherForm === 'true') {
    const cv = trueEmblem();
    const tq = Math.floor(t * 6); // 揺れは毎フレームではなく、1秒に6回だけ変える
    for (let y = 0; y < 80; y += 8) { const h = hash(y, tq), off = SET.calm ? 0 : (h > .85 ? Math.round((hash(y + 1, tq) - .5) * 8) : 0); ctx.drawImage(cv, 0, y, 80, 8, cx - 40 + off, cy - 40 + y, 80, 8); }
    for (let k = 0; k < 6; k++) { const a = -t * 2.4 + k * Math.PI / 3; ctx.fillStyle = '#ff6a8a'; ctx.fillRect(cx + Math.round(Math.cos(a) * 44), cy + Math.round(Math.sin(a) * 44), 2, 2); }
    if (!SET.calm && hash(7, tq) > .55) { ctx.fillStyle = 'rgba(255,60,90,.3)'; ctx.fillRect(cx - 48, cy - 40 + Math.floor(hash(9, tq) * 80), 96, 2); }
    return;
  }
  if (motherForm === 'crumbling' || motherForm === 'broken') {
    let col = null;
    for (const p of crumbs) { p.vy += 140 / 30; p.x += p.vx / 30; p.y += p.vy / 30; if (p.col !== col) { col = p.col; ctx.fillStyle = col; } ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    if (crumbs.length && crumbs.some(p => p.y > PH)) crumbs = crumbs.filter(p => p.y <= PH);
    if (motherForm === 'broken' && Math.floor(t * 3) % 4) { ctx.globalAlpha = .35; ctx.drawImage(motherCv[0] || trueEmblem(), cx - 28, cy - 28, 56, 56); ctx.globalAlpha = 1; }
    return;
  }
  const pulse = (Math.sin(t * 3) + 1) / 2 > .5 ? 1 : 0, ph = Math.floor(t * 2) % 3, key = ph * 2 + pulse;
  if (!motherCv[key]) motherCv[key] = baked(56, 56, g => {
    const cols = ['#e8f6ff', '#9cc8ea', '#5b86b0'], o = 28;
    [26, 17, 9].forEach((r, k) => {
      g.fillStyle = cols[(k + ph) % 3];
      for (let i = 0; i <= r; i++) { g.fillRect(o + i, o - r + i, 1, 1); g.fillRect(o + r - i, o + i, 1, 1); g.fillRect(o - i, o + r - i, 1, 1); g.fillRect(o - r + i, o - i, 1, 1); }
    });
    g.fillStyle = pulse ? '#ffffff' : '#cfe8ff'; g.fillRect(o - 2, o - 2, 4, 4);
  });
  if (t < glitchUntil) { // 矛盾を突かれた瞬間だけ、紋章にノイズが走る
    const cvm = motherCv[key];
    for (let y = 0; y < 56; y += 7) { const off = SET.calm ? (y % 14 ? 2 : -2) : Math.round((Math.random() - .5) * 10); ctx.drawImage(cvm, 0, y, 56, 7, cx - 28 + off, cy - 28 + y, 56, 7); }
    if (!SET.calm && Math.random() > .5) { ctx.fillStyle = 'rgba(255,90,90,.35)'; ctx.fillRect(cx - 30, cy - 28 + Math.floor(Math.random() * 50), 60, 3); }
  } else ctx.drawImage(motherCv[key], cx - 28, cy - 28);
  for (let k = 0; k < 4; k++) { const a = t * 1.2 + k * Math.PI / 2; pset(cx + Math.round(Math.cos(a) * 34), cy + Math.round(Math.sin(a) * 34), '#9cc8ea'); }
}
function drawLocalAI(cx, cy, t) {
  const w = 46, h = 34, x0 = cx - w / 2, y0 = cy - h / 2;
  ctx.fillStyle = '#6b4a14'; ctx.fillRect(x0 - 1, y0 - 1, w + 2, h + 2);
  ctx.fillStyle = '#f0b040'; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = '#2a1e0c'; ctx.fillRect(x0 + 3, y0 + 3, w - 6, h - 6);
  ctx.fillStyle = '#ffd27a'; ctx.fillRect(cx - 12, cy - 4, 7, 2); ctx.fillRect(cx + 5, cy - 4, 7, 2);
  if (Math.floor(t * 2) % 2) ctx.fillRect(cx - 2, cy + 6, 5, 2);
  ctx.fillStyle = '#6b4a14'; ctx.fillRect(cx - 6, y0 + h + 1, 12, 3); ctx.fillRect(cx - 12, y0 + h + 4, 24, 2);
}
// 審査の場：左に調査官とローカルAI、中央に局の審査席と証言の投影台、右に母星AI
const CAM = { x: 0, tx: 0, streak: 0, seal: 0 };
const PANEL = { me: 0, ai: 0, report: 1, mother: 2 };
let deskCv = null, benchCv = null;
function courtCam() {
  const tx = (PANEL[speaker] ?? 0) * PW;
  if (tx === CAM.tx) return;
  CAM.tx = tx;
  if (SET.calm || SET.view === 'cut') { anime.remove(CAM); CAM.x = tx; return; }
  anime.remove(CAM); anime({ targets: CAM, x: tx, duration: 240, easing: 'easeInOutQuad' }); CAM.streak = now() + .24;
  hiss(.18, { type: 'bandpass', f: 900, to: 2400, vol: .03 });
}
function drawDesk(ox, flip) {
  if (!deskCv) deskCv = baked(170, 44, g => {
    g.fillStyle = '#2a2230'; g.fillRect(0, 6, 170, 38); g.fillStyle = '#5a4a5a'; g.fillRect(0, 0, 170, 7); g.fillStyle = '#7a6a7a'; g.fillRect(0, 0, 170, 2);
    g.fillStyle = '#221a28'; for (let x = 12; x < 170; x += 26) g.fillRect(x, 10, 2, 34);
  });
  ctx.drawImage(deskCv, flip ? ox + 22 : ox, PH - 44);
}
function drawBench(ox, t) {
  if (!benchCv) benchCv = baked(124, 34, g => {
    g.fillStyle = '#1c2a48'; g.fillRect(0, 4, 124, 30); g.fillStyle = '#c8a050'; g.fillRect(0, 2, 124, 3); g.fillRect(0, 31, 124, 2);
    g.fillStyle = '#16223c'; for (let x = 10; x < 124; x += 20) g.fillRect(x, 8, 2, 22);
  });
  ctx.drawImage(benchCv, ox + 34, 8);
  const lit = now() < CAM.seal;  // 局の印（判子が押されると光る）
  const cx = ox + 96, cy = 24;
  for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
    const d = x * x + y * y; if (d > 100) continue;
    ctx.fillStyle = d > 72 ? (lit ? '#ffd0d0' : '#e8b0a0') : (Math.abs(x) < 5 && Math.abs(y) < 5 && (Math.abs(x) === 4 || Math.abs(y) === 4 || x === 0)) ? '#ffe8e0' : (lit ? '#ff4a5a' : '#b02a3a');
    ctx.fillRect(cx + x, cy + y, 1, 1);
  }
  // 証言の投影台
  ctx.fillStyle = '#26324f'; ctx.fillRect(ox + 82, PH - 26, 28, 26); ctx.fillStyle = '#3a4a70'; ctx.fillRect(ox + 80, PH - 28, 32, 3);
  if (speaker === 'report') {
    ctx.globalAlpha = .75 + Math.sin(t * 6) * .1;
    ctx.fillStyle = '#0f3a52'; ctx.fillRect(ox + 66, 50, 60, 54); ctx.fillStyle = '#7fe8ff'; ctx.fillRect(ox + 66, 50, 60, 1); ctx.fillRect(ox + 66, 103, 60, 1);
    for (let y = 56; y < 100; y += 6) ctx.fillRect(ox + 71, y, 20 + Math.floor(hash(y, 3) * 30), 1);
    if (Math.floor(t * 8) % 5 === 0) { ctx.fillStyle = '#c8f8ff'; ctx.fillRect(ox + 66, 50 + Math.floor((t * 40) % 54), 60, 1); }
    ctx.globalAlpha = 1;
  } else { ctx.fillStyle = 'rgba(127,232,255,.25)'; ctx.fillRect(ox + 86, PH - 34, 20, 6); }
}
function drawLeft(ox, t) {
  const f = WB.face, o = { eye: WB.blink > 0 ? 'closed' : 'open', br: q(.4 * Math.sin(t * 2.6), .2) };
  if (speaker === 'me') {
    if (f === 'happy') { o.eye = 'happy'; o.blush = 1; } else if (f === 'think') o.eye = 'half'; else if (f === 'sleepy') o.eye = 'closed'; else if (f === 'shock') o.eye = 'strain';
    if (typing) o.chew = Math.floor(t * 8) % 2;
  }
  blit(ctx, sideSprite(o), ox + 64, 60, 2);
  drawDesk(ox, false);
  // 机の上のローカルAI（小さな端末）
  const ax = ox + 14, ay = PH - 62, on = speaker === 'ai';
  ctx.fillStyle = '#6b4a14'; ctx.fillRect(ax - 1, ay - 1, 32, 24); ctx.fillStyle = on ? '#ffc860' : '#c8902a'; ctx.fillRect(ax, ay, 30, 22);
  ctx.fillStyle = '#2a1e0c'; ctx.fillRect(ax + 2, ay + 2, 26, 18); ctx.fillStyle = '#ffd27a';
  ctx.fillRect(ax + 7, ay + 8, 4, 2); ctx.fillRect(ax + 19, ay + 8, 4, 2); if (on && Math.floor(t * 4) % 2) ctx.fillRect(ax + 13, ay + 14, 4, 2);
  ctx.fillStyle = '#6b4a14'; ctx.fillRect(ax + 11, ay + 22, 8, 4);
}
function drawRight(ox, t) { drawMother(ox + 100, 66, t); drawDesk(ox, true); }
function drawCourt(t) {
  courtCam();
  const cx = Math.round(CAM.x);
  bgCourt(t, cx);
  for (let p = 0; p < 3; p++) {
    const ox = p * PW - cx; if (ox <= -PW || ox >= PW) continue;
    if (p === 0) drawLeft(ox, t); else if (p === 1) drawBench(ox, t); else drawRight(ox, t);
  }
  if (now() < CAM.streak) { ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 14; i++) ctx.fillRect(0, Math.floor(hash(i, Math.floor(t * 30)) * PH), PW, 1); }
}
function drawSpeaker(t) {
  const cx = mode === 'space' ? 54 : 96;
  if (speaker === 'me') { WB.talk = typing; blit(ctx, frontSprite(frontOpts(WB.face)), cx - 40, 66, 2); }
  else if (speaker === 'ai') drawLocalAI(cx, 82, t);
  else if (speaker === 'hq') drawHQ(cx, 78, t);
  else drawMother(cx, 76, t);
}
function drawHQ(cx, cy, t) { // 母星報告局：金色の印章（審査が締まったときだけ回線がつながる）
  const r0 = 22;
  for (let k = 0; k < 3; k++) {
    const r = r0 - k * 6; ctx.fillStyle = ['#f0d890', '#b89448', '#6a5228'][k];
    for (let a = 0; a < 64; a++) { const th = a / 64 * Math.PI * 2; ctx.fillRect(cx + Math.round(Math.cos(th) * r), cy + Math.round(Math.sin(th) * r), 2, 2); }
  }
  ctx.fillStyle = '#fff4c8'; ctx.fillRect(cx - 3, cy - 3, 6, 6);
  const k = Math.floor(t * 3) % 8; ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx + Math.round(Math.cos(k / 8 * Math.PI * 2) * (r0 + 5)), cy + Math.round(Math.sin(k / 8 * Math.PI * 2) * (r0 + 5)), 2, 2);
}

// ================= 掘る（データの地層） =================
const DG = { T: 32, cols: 6, rows: 8, mapId: null, map: null, tiles: [], px: 0, py: 0, face: 1, digging: false, walking: false, camY: 0, parts: [], busy: false, crack: null, freeze: 0 };
const LAYERS = [
  { base: '#8c7458', dark: '#6e5a44', lite: '#a88e70', hole: '#2e241c' }, { base: '#8c7458', dark: '#6e5a44', lite: '#a88e70', hole: '#2e241c' },
  { base: '#6f5642', dark: '#56412f', lite: '#86694f', hole: '#261d17' }, { base: '#6f5642', dark: '#56412f', lite: '#86694f', hole: '#261d17' },
  { base: '#56473f', dark: '#40342e', lite: '#6c5a50', hole: '#1f1916' }, { base: '#56473f', dark: '#40342e', lite: '#6c5a50', hole: '#1f1916' },
  { base: '#3b3044', dark: '#2a2232', lite: '#544660', hole: '#151019' }, { base: '#3a3d48', dark: '#2a2c34', lite: '#5a5e6c', hole: '#111216' },
];
const layerName = r => r < 0 ? '地表' : r === 7 ? (DG.map.bottom || '暗号化領域') : DG.map.layers[r < 2 ? 0 : r < 4 ? 1 : r < 6 ? 2 : 3];
const CRACKS = Array.from({ length: 6 }, (_, k) => { const a = k / 6 * Math.PI * 2 + hash(k, 3); return [Math.cos(a), Math.sin(a), .5 + hash(k, 4) * .5]; });
function digState(id) { if (!S.digs[id]) S.digs[id] = { dug: [], wx: 2, wy: -1 }; return S.digs[id]; }
function digInit(id) {
  DG.mapId = id; DG.map = MAPS[id]; DG.tiles = [];
  const st = digState(id);
  DG.map.grid.forEach((row, r) => [...row].forEach((ch, c) => {
    const t = { t: 'soil', dug: false };
    if (ch === 'r') t.t = 'rock';
    else if (ch === 'R') t.t = 'room';
    else if (ch !== 's') {
      t.item = DG.map.items[ch];
      const lock = DG.map.locked && DG.map.locked[ch];
      t.t = lock && !S.flags[lock] ? 'rock' : 'item';
    }
    DG.tiles.push(t);
  }));
  for (const i of st.dug) if (DG.tiles[i]) DG.tiles[i].dug = true;
  DG.px = st.wx * DG.T; DG.py = (st.wy + 1) * DG.T; DG.camY = camTarget(); DG.parts = []; DG.crack = null;
}
const dgPos = () => digState(DG.mapId);
const tileAt = (c, r) => (c < 0 || c >= DG.cols || r < 0 || r >= DG.rows) ? null : DG.tiles[r * DG.cols + c];
const open = (c, r) => r === -1 ? (c >= 0 && c < DG.cols) : !!(tileAt(c, r) && tileAt(c, r).dug);
function camTarget() { return Math.max(0, Math.min(DG.T * (DG.rows + 1) - PH, DG.py - 56)); }
const tileCache = new Map();
function paintTile(g, c, r) {
  const T = DG.T, L = LAYERS[r], tl = tileAt(c, r);
  const op = (cc, rr) => open(cc, rr);
  if (tl.dug) {
    g.fillStyle = L.hole; g.fillRect(0, 0, T, T);
    g.fillStyle = L.dark;
    for (let k = 0; k < 6; k++) g.fillRect(Math.floor(hash(c * 7 + k, r * 5) * T), Math.floor(hash(c * 3 + k, r * 11 + 1) * T), 2, 1);
    if (!op(c, r - 1)) g.fillRect(0, 0, T, 2);
    if (!op(c - 1, r)) g.fillRect(0, 0, 2, T);
    if (!op(c + 1, r)) g.fillRect(T - 2, 0, 2, T);
    if (!op(c, r + 1)) g.fillRect(0, T - 2, T, 2);
    return;
  }
  if (tl.t === 'rock') {
    g.fillStyle = '#3c3f4a'; g.fillRect(0, 0, T, T); g.fillStyle = '#2a2c34';
    for (let i = 0; i < T; i += 4) for (let j = 0; j < T; j += 4) if ((i + j + r) % 8 === 0) g.fillRect(i, j, 2, 2);
    g.fillStyle = '#7d8496'; g.fillRect(13, 15, 7, 6); g.fillRect(14, 11, 1, 4); g.fillRect(18, 11, 1, 4); g.fillRect(14, 10, 5, 1);
    return;
  }
  g.fillStyle = L.base; g.fillRect(0, 0, T, T);
  for (let k = 0; k < 26; k++) { g.fillStyle = hash(k, c + r * 9) > .5 ? L.dark : L.lite; g.fillRect(Math.floor(hash(c * 13 + k, r * 7 + 3) * T), Math.floor(hash(c * 5 + k, r * 17 + 9) * T), 1 + (k % 3 === 0), 1); }
}
function drawTile(c, r, y0, t) {
  const tl = tileAt(c, r), T = DG.T, x0 = c * T;
  const key = DG.mapId + ',' + c + ',' + r + (tl.dug ? 'd' + [+open(c, r - 1), +open(c - 1, r), +open(c + 1, r), +open(c, r + 1)].join('') : tl.t);
  let cv = tileCache.get(key);
  if (!cv) { cv = baked(T, T, g => paintTile(g, c, r)); tileCache.set(key, cv); }
  ctx.drawImage(cv, x0, y0);
  if (tl.dug || tl.t === 'rock') {
    if (tl.dug && tl.t === 'room' && !(INV && INV.st.auto)) { ctx.fillStyle = Math.floor(t * 2) % 2 ? '#3fb0d0' : '#2a7a90'; ctx.fillRect(x0 + 8, y0 + 6, 16, 1); ctx.fillRect(x0 + 8, y0 + 6, 1, 22); ctx.fillRect(x0 + 23, y0 + 6, 1, 22); }
    return;
  }
  if (r === 6) for (let k = 0; k < 5; k++) if (hash(k + Math.floor(t * 10), c + r) > .6) pset(x0 + Math.floor(hash(k, Math.floor(t * 10) + c) * T), y0 + Math.floor(hash(k + 3, Math.floor(t * 10) + r) * T), '#b07ad8');
  if (tl.t === 'item') {
    const on = Math.floor(t * 3) % 3 !== 0;
    ctx.fillStyle = on ? '#9fe0ff' : '#5fa8c8';
    if (/cube|spore/.test(tl.item)) { ctx.fillRect(x0 + 12, y0 + 12, 8, 8); ctx.fillStyle = '#e8fbff'; ctx.fillRect(x0 + 12, y0 + 12, 8, 1); }
    else { ctx.fillRect(x0 + 10, y0 + 13, 12, 7); ctx.fillStyle = '#e8fbff'; ctx.fillRect(x0 + 10, y0 + 13, 12, 1); ctx.fillRect(x0 + 15, y0 + 13, 2, 7); }
    if (on) pset(x0 + 24, y0 + 9, '#ffffff');
  }
  if (tl.t === 'room') {
    ctx.fillStyle = Math.floor(t * 4) % 2 ? '#7fe8ff' : '#3fb0d0';
    ctx.fillRect(x0 + 8, y0 + 6, 16, 1); ctx.fillRect(x0 + 8, y0 + 6, 1, 22); ctx.fillRect(x0 + 23, y0 + 6, 1, 22); ctx.fillRect(x0 + 8, y0 + 27, 16, 1);
    ctx.fillStyle = '#1b3440'; ctx.fillRect(x0 + 9, y0 + 7, 14, 20);
  }
}
const grassCv = [];
function drawDig(t, dt) {
  DG.camY += (camTarget() - DG.camY) * Math.min(1, dt * 6);
  const cy = Math.round(DG.camY), T = DG.T;
  ctx.fillStyle = '#0e1626'; ctx.fillRect(0, 0, PW, PH);
  const sy = -cy;
  if (sy + T > 0) {
    const f = Math.floor(t * 4) % 4;
    if (!grassCv[f]) grassCv[f] = baked(PW, T, g => {
      const gr = g.createLinearGradient(0, 0, 0, T); gr.addColorStop(0, '#13213a'); gr.addColorStop(1, '#1d3354'); g.fillStyle = gr; g.fillRect(0, 0, PW, T);
      for (let x = 0; x < PW; x += 2) { const h = 2 + Math.floor((Math.sin(x * .21) + 1) * 2 + hash(x, 5) * 4 + Math.sin(f * Math.PI / 2 + x * .3) * .8); g.fillStyle = (x / 2) % 2 ? '#5fae6a' : '#7cc77e'; g.fillRect(x, T - h, 2, h); }
    });
    ctx.drawImage(grassCv[f], 0, sy);
  }
  for (let r = 0; r < DG.rows; r++) { const yy = (r + 1) * T - cy; if (yy > PH || yy + T < 0) continue; for (let c = 0; c < DG.cols; c++) drawTile(c, r, yy, t); }
  if (DG.crack) {
    const { c, r, n } = DG.crack, x0 = c * T + 16, y0 = (r + 1) * T + 16 - cy;
    ctx.fillStyle = '#1a120c';
    for (const [dx, dy, len] of CRACKS) for (let k = 0; k < n * 5 * len; k++) ctx.fillRect(Math.round(x0 + dx * k + Math.sin(k) * .8), Math.round(y0 + dy * k), 1, 1);
  }
  const frozen = performance.now() < DG.freeze;
  DG.parts = DG.parts.filter(p => frozen || (p.life -= dt) > 0);
  for (const p of DG.parts) { if (!frozen) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; } ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y - cy), p.s, p.s); }
  const o = { eye: WB.blink > 0 ? 'closed' : 'open', br: q(.4 * Math.sin(t * 2.6), .2) };
  if (DG.digging) { o.hx = 1; o.hy = 3; o.walk = 1; o.dig = 1; o.wp = Math.floor(t * 12) % 2; o.eye = 'closed'; }
  else if (DG.walking) { o.walk = 1; o.wp = Math.floor(t * 9) % 2; o.bob = o.wp ? -1 : 0; }
  blit(ctx, sideSprite(o), DG.px + T / 2 - 24, DG.py - cy, 1, DG.face < 0);
}
function burst(c, r, L) {
  for (let i = 0; i < 26; i++) DG.parts.push({ x: c * DG.T + 6 + Math.random() * 20, y: (r + 1) * DG.T + 6 + Math.random() * 20, vx: (Math.random() - .5) * 120, vy: -50 - Math.random() * 80, life: .5 + Math.random() * .4, col: Math.random() > .5 ? L.lite : L.dark, s: Math.random() > .5 ? 2 : 1 });
}
function pathTo(sc, sr, tc, tr) {
  const key = (c, r) => c + ',' + r, prev = { [key(sc, sr)]: null }, qu = [[sc, sr]];
  while (qu.length) {
    const [c, r] = qu.shift(); if (c === tc && r === tr) break;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dc, nr = r + dr, k = key(nc, nr); if (k in prev || !open(nc, nr)) continue; prev[k] = [c, r]; qu.push([nc, nr]); }
  }
  if (!(key(tc, tr) in prev)) return null;
  const path = []; let cur = [tc, tr]; while (cur) { path.unshift(cur); cur = prev[key(cur[0], cur[1])]; }
  return path.slice(1);
}
function moveTo(c, r, dur = 230) {
  const p = dgPos(); if (c !== p.wx) DG.face = c > p.wx ? 1 : -1;
  p.wx = c; p.wy = r;
  return anime({ targets: DG, px: c * DG.T, py: (r + 1) * DG.T, duration: dur, easing: 'linear' }).finished;
}
function layerTag() { $('tag').textContent = (dgPos().wy < 0 ? '' : '層：') + layerName(dgPos().wy); refreshMid(); }
async function onDigTap(lx, ly) {
  if (DG.busy) return;
  const c = Math.floor(lx / DG.T), r = Math.floor((ly + DG.camY) / DG.T) - 1, p = dgPos();
  if (c < 0 || c >= DG.cols || r < -1 || r >= DG.rows) return;
  DG.busy = true;
  try {
    if (c === p.wx && r === p.wy) { const tl = tileAt(c, r); if (tl && tl.t === 'room' && !INV.st.auto) await enterRoom(); return; }
    if (open(c, r)) {
      const path = pathTo(p.wx, p.wy, c, r);
      if (path) { DG.walking = true; for (const [pc, pr] of path) await moveTo(pc, pr); DG.walking = false; layerTag(); save(); }
      const tl = tileAt(c, r); if (path && tl && tl.t === 'room' && !INV.st.auto) await enterRoom();
      return;
    }
    const tl = tileAt(c, r);
    const nbrs = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([x, y]) => open(x, y));
    if (!nbrs.length) { hint('ai', '掘った穴のとなりしか掘れません。'); return; }
    if (tl.t === 'rock') {
      SE.rock(); shake(true);
      if (!S.seen.rock) { S.seen.rock = 1; await say('ai', '暗号化された領域です。いまの権限では掘れません。'); await say('me', 'かたい。', 'sleepy'); }
      else hint('ai', '暗号化された領域です。掘れません。');
      return;
    }
    if (Math.abs(c - p.wx) + Math.abs(r - p.wy) !== 1) { // 掘る場所のとなりまで、自分で歩いていく
      let best = null;
      for (const [x, y] of nbrs) { const path = pathTo(p.wx, p.wy, x, y); if (path && (!best || path.length < best.length)) best = path; }
      if (!best) { hint('ai', 'そこまでは、掘った穴でつながっていません。'); return; }
      DG.walking = true; for (const [pc, pr] of best) await moveTo(pc, pr); DG.walking = false; layerTag();
    }
    if (c !== p.wx) DG.face = c > p.wx ? 1 : -1;
    DG.digging = true; DG.crack = { c, r, n: 0 };
    for (let k = 1; k <= 3; k++) { await sleep(150); DG.crack.n = k; SE.crack(); }
    await sleep(90);
    SE.dig(); vibrate(18); shake(true);
    DG.crack = null; DG.freeze = performance.now() + 70;
    burst(c, r, LAYERS[r]);
    tl.dug = true; p.dug.push(r * DG.cols + c);
    DG.digging = false;
    await moveTo(c, r);
    layerTag(); save();
    if (r === 6 && !S.seen.deep && DG.map.layers[3] === '削除済み領域') { S.seen.deep = 1; await say('ai', 'この層は、消された記録の跡です。'); await say('me', 'ふかい。', 'think'); }
    if (tl.t === 'item') { const it = ITEMS[tl.item]; await run(it.lines); if (it.ev) await addEv(it.ev); }
    if (tl.t === 'room' && !INV.st.auto) { await enterRoom(); return; }
  } finally { DG.busy = false; if (mode === 'dig' && INV) invReady(); }
}

// ================= 3D：再構成された場所 =================
let renderer = null, R3 = null, R3fail = false;
const ray = new Raycaster();
function ensureRenderer() {
  if (!renderer && !R3fail) {
    try { renderer = new WebGLRenderer({ canvas: glc, antialias: false, powerPreference: 'low-power' }); renderer.setPixelRatio(1); renderer.setSize(GLW, GLH, false); }
    catch (e) { R3fail = true; }
  }
  return renderer;
}
function podFace() { // 第4話の複製の「同じ顔」
  return baked(16, 12, g => { g.fillStyle = '#7fe8ff'; g.fillRect(4, 3, 2, 3); g.fillRect(10, 3, 2, 3); g.fillRect(5, 8, 6, 1); g.fillStyle = '#2a4a6a'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 11, 16, 1); });
}
function applyCam() { const c = R3.camS; R3.cam.position.set(c.px, c.py, c.pz); R3.cam.lookAt(c.lx, c.ly, c.lz); }
function setView(i, instant) {
  const v = R3.views[i], from = R3.view; R3.view = i;
  $('viewname').innerHTML = `<small>${esc(ROOMS[R3.id] || '')}</small>${esc(v.name)}`; refreshMid();
  const to = { px: v.pos[0], py: v.pos[1], pz: v.pos[2], lx: v.look[0], ly: v.look[1], lz: v.look[2] };
  const place = () => { Object.assign(R3.camS, to); R3.wb.position.set(...v.wb); applyCam(); };
  if (instant) { place(); return Promise.resolve(); }
  if (SET.view === 'cut') { // 3D酔い対策：カメラを動かさず、短い暗転で切り替える
    R3.moving = true; SE.tick();
    const el = document.createElement('div'); el.className = 'fade'; fx.appendChild(el);
    return anime({ targets: el, opacity: [0, 1], duration: 110, easing: 'linear' }).finished.then(() => { place(); return anime({ targets: el, opacity: 0, duration: 160, easing: 'linear' }).finished; }).then(() => { el.remove(); R3.moving = false; });
  }
  R3.moving = true; SE.whoosh(); // なめらか：ゆるやかな加減速。転がりや上下の揺れは入れない
  const dur = Math.abs(i - from) > 1 ? 1500 : 1100;
  anime({ targets: R3.wb.position, x: v.wb[0], y: v.wb[1], z: v.wb[2], duration: dur, easing: 'easeInOutSine' });
  return anime({ targets: R3.camS, ...to, duration: dur, easing: 'easeInOutSine', update: applyCam }).finished.then(() => { R3.moving = false; });
}
function scanIn() {
  const { clip, scanBar } = R3, o = { z: 9.5 };
  R3.scanning = true; renderer.clippingPlanes = [clip]; scanBar.visible = true; SE.scan();
  const upd = () => { clip.constant = -o.z; scanBar.position.z = o.z + .02; };
  upd();
  return anime({ targets: o, z: -33, duration: 1500, easing: 'easeInOutSine', update: upd }).finished.then(() => { renderer.clippingPlanes = []; scanBar.visible = false; R3.scanning = false; });
}
function roomSetup() {
  const id = DG.map.room;
  if (!ensureRenderer()) { mode = 'court'; speaker = 'ai'; setStageMode(); return; }
  if (!R3 || R3.id !== id) { if (R3) R3.dispose(); R3 = buildScene(id, renderer, podFace()); }
  mode = 'wh'; setStageMode();
  const v = Math.min(S.whView[id] || 0, 2); R3.view = v; setView(v, true);
  R3.scanP = scanIn();
  setBox('ai', '記録から、空間を再構成しています……', false); setCmd([]);
}
async function enterRoom() {
  S.where = 'room'; save();
  await fadeTo(roomSetup);
  await startRoom();
}
function roomTitle(id) { // 部屋に入るとき、空間の名前を帯で出す
  const name = ROOMS[id]; if (!name) return;
  logPush('ch', name + 'を再構成');
  const el = document.createElement('div'); el.className = 'roomttl'; el.innerHTML = `<small>記録から再構成</small><b>${esc(name)}</b>`; fx.appendChild(el);
  if (SET.calm) { setTimeout(() => el.remove(), 2200); return; }
  anime.timeline({}).add({ targets: el, opacity: [0, 1], translateY: [-6, 0], duration: 320, easing: 'easeOutQuad' })
    .add({ targets: el, opacity: 0, duration: 450, delay: 1700, easing: 'linear', complete: () => el.remove() });
}
async function startRoom() {
  const id = DG.map.room;
  if (!R3fail) roomTitle(id);
  if (R3fail) {
    await say('ai', 'この端末では、3Dの再構成ができませんでした。記録だけ取り出します。');
    for (const h of Object.values(HOTS[id])) if (h.ev) await addEv(h.ev);
    S.where = 'dig'; save(); await fadeTo(digSetup); invReady(); return;
  }
  if (R3.scanP) await R3.scanP;
  if (!S.seen.whIntro) {
    S.seen.whIntro = 1;
    await say('ai', '再構成しました。記録が欠けている場所は、ノイズで表示されます。');
    if (id === 'warehouse') { // 冷凍倉庫のときだけの掛け合い（話を選んで第2話以降から始めたときは出さない）
      await say('me', 'さむそう。');
      await say('ai', '再構成なので、寒くありません。');
      await say('me', '気持ちの問題。', 'think');
    }
    await say('ai', '左右のボタンかスワイプ、下の見取り図で場所を移動します。光っている所をタップすると調べます。');
    if (SET.view === 'smooth') await say('ai', '画面の動きで酔いやすい場合は、右上の「設定」で、視点の移動を「瞬間切替」にできます。');
    save();
  }
  invReady();
}
async function leaveRoom() {
  if (!R3 || R3.moving || R3.scanning || dlg) return;
  S.where = 'dig'; save();
  await fadeTo(digSetup); invReady();
}
const hotSeen = h => S.seen['wh_' + R3.id + '_' + h.id];
function drawWH(t) {
  WB.talk = typing && speaker === 'me';
  const fo = frontOpts(speaker === 'me' ? WB.face : 'normal'), fk = frontKey(fo);
  if (fk !== R3.wkey) { R3.wkey = fk; const wc = R3.wcv.getContext('2d'); wc.clearRect(0, 0, 40, 32); wc.drawImage(frontSprite(fo), 0, 0); R3.wtx.needsUpdate = true; }
  R3.update(now(), SET.calm);
  for (const h of R3.hot) {
    h.mark.visible = h.view === R3.view && !R3.moving && !R3.scanning;
    h.mark.position.y = h.by + Math.round(Math.sin(t * 4) * 2) * .03;
    const sc = hotSeen(h) ? .26 : .34 + (Math.floor(t * 3) % 2) * .06; h.mark.scale.set(sc, sc, 1);
    h.mark.material.opacity = hotSeen(h) ? .45 : 1;
  }
  renderer.render(R3.scene, R3.cam);
}
async function whTap(nx, ny) {
  if (!R3 || R3.moving || R3.scanning || DG.busy) return;
  const id = pickHot(nx, ny); if (!id) return;
  DG.busy = true;
  try {
    const h = HOTS[R3.id][id], seenBefore = S.seen['wh_' + R3.id + '_' + id];
    S.seen['wh_' + R3.id + '_' + id] = 1; save();
    if (seenBefore && h.again) await run(h.again);  // 二度目は別の一言
    else { await run(h.lines); if (h.ev) await addEv(h.ev); if (h.after) await run(h.after); }
    refreshMid();
  } finally { DG.busy = false; if (mode === 'wh' && INV) invReady(); }
}
const HOT_TOL = 24; // 指で押しやすい大きさ（約44px）になるよう、外側にこれだけ（px）ゆるめる
function pickHot(nx, ny) {
  const vis = R3.hot.filter(h => h.view === R3.view); if (!vis.length) return null;
  const r = stage.getBoundingClientRect(), W = r.width / 2, H = r.height / 2, tx = (nx + 1) * W, ty = (1 - ny) * H;
  const toPx = v => { const p = v.clone().project(R3.cam); return [(p.x + 1) * W, (1 - p.y) * H]; };
  // 1) 光る目印を押したら、その所（目印が別の所の箱に重なっていても、目印を優先）
  let best = null, bd = 12; // 目印そのもの（画面で十数px）の上を押したときだけ
  for (const h of vis) { const [mx, my] = toPx(h.mark.position), d = Math.hypot(mx - tx, my - ty); if (d <= bd) { bd = d; best = h.id; } }
  if (best) return best;
  // 2) 箱に当たれば、その所
  ray.setFromCamera(new Vector2(nx, ny), R3.cam);
  const hit = ray.intersectObjects(vis.map(h => h.mesh))[0];
  if (hit) return hit.object.userData.id;
  // 3) 少し外れていたら、箱の外形か目印から、いちばん近い所
  bd = HOT_TOL;
  for (const h of vis) {
    const g = h.mesh.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const X of [bb.min.x, bb.max.x]) for (const Y of [bb.min.y, bb.max.y]) for (const Z of [bb.min.z, bb.max.z]) {
      const [px2, py2] = toPx(h.mesh.localToWorld(new Vector3(X, Y, Z))); x0 = Math.min(x0, px2); x1 = Math.max(x1, px2); y0 = Math.min(y0, py2); y1 = Math.max(y1, py2);
    }
    const dBox = Math.hypot(Math.max(x0 - tx, 0, tx - x1), Math.max(y0 - ty, 0, ty - y1));
    const [mx, my] = toPx(h.mark.position), dMark = Math.max(0, Math.hypot(mx - tx, my - ty) - 10);
    const d = Math.min(dBox, dMark);
    if (d <= bd) { bd = d; best = h.id; }
  }
  return best;
}
async function changeView(d) { if (R3) await jumpView((R3.view + d + 3) % 3); }
async function jumpView(i) {
  if (!R3 || R3.moving || R3.scanning || DG.busy || dlg || i === R3.view) return;
  S.whView[R3.id] = i; save();
  await setView(i);
}

// ================= 調査（掘る＋3D） =================
let INV = null;
const invDone = () => INV.st.need.every(id => S.ev.includes(id));
function digSetup() { digInit(INV.st.map); mode = 'dig'; setStageMode(); layerTag(); }
async function investigate(st) {
  if (st.unlock) S.flags[st.unlock] = 1;
  INV = { st };
  const done = new Promise(res => { INV.finish = res; });
  if (S.where === 'room' && !st.auto) { digInit(st.map); await fadeTo(roomSetup); await startRoom(); }
  else {
    S.where = 'dig';
    await fadeTo(digSetup);
    const fk = 'first_' + S.ep + '_' + S.si;
    if (!S.seen[fk]) { S.seen[fk] = 1; save(); await run(st.first || []); }
    invReady();
  }
  await done;
  S.where = 'dig'; INV = null; save();
}
function invReady() {
  if (!INV || dlg) return;
  const done = invDone();
  if (INV.st.auto && done) { setCmd([]); INV.finish(); return; }
  const go = { label: '報告へ進む', cls: 'go', fn: () => { setCmd([]); INV.finish(); } };
  if (mode === 'wh') {
    hint('ai', done ? '報告に使えるデータは揃っています。' : '光っている所をタップして、調べてください。');
    setCmd([{ label: '地層に戻る', fn: () => leaveRoom() }, ...(done ? [go] : [])]);
  } else {
    hint('ai', done ? '報告に使えるデータは揃っています。' : '掘った穴のとなりをタップすると掘ります。穴の中はタップで移動。');
    setCmd(done && !INV.st.auto ? [go] : []);
  }
  refreshMid();
}

// ================= 演出 =================
function shake(small) { if (SET.calm) return; anime.remove(stage); anime({ targets: stage, translateX: small ? [0, -2, 2, 0] : [0, -6, 6, -4, 4, 0], duration: small ? 140 : 360, easing: 'linear' }); }
async function flash(color, strong) {
  const fl = document.createElement('div'); fl.className = 'flash'; fl.style.background = color; fx.appendChild(fl);
  await anime({ targets: fl, opacity: [SET.calm ? .25 : strong, 0], duration: 450, easing: 'linear' }).finished; fl.remove();
}
function speedlines(el, dur) {
  const cv = document.createElement('canvas'); cv.className = 'sl'; cv.width = PW; cv.height = PH; el.prepend(cv);
  const g = cv.getContext('2d');
  const draw = () => {
    g.clearRect(0, 0, PW, PH); g.strokeStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 46; i++) { const a = Math.random() * Math.PI * 2, r0 = 34 + Math.random() * 26; g.beginPath(); g.moveTo(PW / 2 + Math.cos(a) * r0, PH / 2 + Math.sin(a) * r0 * .8); g.lineTo(PW / 2 + Math.cos(a) * 160, PH / 2 + Math.sin(a) * 130); g.stroke(); }
  };
  draw(); if (!SET.calm) { const id = setInterval(draw, 70); setTimeout(() => clearInterval(id), dur); }
}
async function cutin(text, face) { // 調査官のカットイン（決め台詞）
  const el = document.createElement('div'); el.className = 'cutin' + (face ? ' say' : '');
  el.innerHTML = `<div class="band"><canvas width="40" height="32"></canvas><span>${text}</span></div>`;
  fx.appendChild(el);
  const cv = el.querySelector('.band canvas');
  drawImg(cv.getContext('2d'), frontImg(face || { eye: 'happy', blush: 1, ear: 1 }), 0, 0, 1);
  speedlines(el, 1300); SE.present(); vibrate([40, 40, 80]); flash('#ffffff', .9); shake();
  await anime.timeline()
    .add({ targets: el.querySelector('.band'), translateX: ['-110%', '0%'], duration: 240, easing: 'easeOutQuad' })
    .add({ targets: el.querySelector('span'), scale: [1.8, 1], duration: 320, easing: 'easeOutBack' }, '-=80')
    .add({ targets: cv, translateY: [0, -6, 0, -4, 0], duration: 500, easing: 'steps(5)' }, '-=200')
    .add({ duration: 600 }).add({ targets: el, opacity: [1, 0], duration: 260, easing: 'linear' }).finished;
  el.remove();
}
async function presentCut() { // 証拠を出すときの合図（正解かどうかは、まだ分からない）
  const el = document.createElement('div'); el.className = 'cutin sub';
  el.innerHTML = `<div class="band"><canvas width="56" height="32"></canvas><span>提出します</span></div>`;
  fx.appendChild(el);
  const cv = el.querySelector('.band canvas'), g = cv.getContext('2d');
  drawImg(g, frontImg({ eye: 'open', br: 0 }), 0, 0, 1);
  g.fillStyle = '#f4ecd8'; g.fillRect(40, 10, 13, 16); g.fillStyle = '#9aa6bd'; for (let y = 13; y < 24; y += 3) g.fillRect(42, y, 9, 1); // 手に持った記録
  g.fillStyle = '#86613f'; g.fillRect(37, 20, 5, 4);
  hiss(.12, { type: 'highpass', f: 3000, vol: .05 }); tone(660, .09, { type: 'triangle', vol: .05 }); tone(880, .12, { type: 'triangle', vol: .05, at: .08 });
  await anime.timeline()
    .add({ targets: el.querySelector('.band'), translateX: ['-110%', '0%'], duration: 220, easing: 'easeOutQuad' })
    .add({ duration: 520 }).add({ targets: el, opacity: [1, 0], duration: 200, easing: 'linear' }).finished;
  el.remove();
}
async function fadeTo(fn) {
  if (!SET.calm) return wipeTo(fn);
  const el = document.createElement('div'); el.className = 'fade'; fx.appendChild(el);
  await anime({ targets: el, opacity: [0, 1], duration: 300, easing: 'linear' }).finished;
  fn();
  await anime({ targets: el, opacity: 0, duration: 350, easing: 'linear' }).finished; el.remove();
}
async function wipeTo(fn) { // データの砂嵐が走る場面転換
  const cv = document.createElement('canvas'); cv.className = 'wipe'; cv.width = 48; cv.height = 36; fx.appendChild(cv);
  const g = cv.getContext('2d'), img = g.createImageData(48, 36), b = new Uint32Array(img.data.buffer), cols = [0xff7a5a3a, 0xffe0e09f, 0xff44402d, 0xffffffff];
  const paint = p => { for (let y = 0; y < 36; y++) { const edge = p * 56 - 6 + hash(y, 7) * 8; for (let x = 0; x < 48; x++) b[y * 48 + x] = x < edge - 3 ? 0xff0d0705 : x < edge ? cols[(Math.random() * 4) | 0] : 0; } g.putImageData(img, 0, 0); };
  SE.wipe();
  const o = { p: 0 };
  await anime({ targets: o, p: 1, duration: 300, easing: 'linear', update: () => paint(o.p) }).finished;
  fn();
  await anime({ targets: o, p: 0, duration: 300, easing: 'linear', update: () => paint(o.p) }).finished;
  cv.remove();
}
async function interCard(text) { // 場面の区切りの字幕（「それから」など）
  const el = document.createElement('div'); el.className = 'chap'; el.innerHTML = `<b>${esc(text)}</b>`; fx.appendChild(el);
  await anime.timeline().add({ targets: el, opacity: [0, 1], duration: 500, easing: 'linear' }).add({ duration: 1100 }).add({ targets: el, opacity: 0, duration: 400, easing: 'linear' }).finished;
  el.remove();
}
async function chapterCard(ep) {
  const el = document.createElement('div'); el.className = 'chap';
  el.innerHTML = `<div>第${ep}話</div><b>${EP_TITLES[ep]}</b>`;
  fx.appendChild(el);
  await anime.timeline().add({ targets: el, opacity: [0, 1], duration: 500, easing: 'linear' })
    .add({ targets: el.querySelector('b'), letterSpacing: ['.5em', '.04em'], duration: 900, easing: 'easeOutQuad' }, '-=300')
    .add({ duration: 1000 }).add({ targets: el, opacity: 0, duration: 400, easing: 'linear' }).finished;
  el.remove();
}
async function testimonyTitle(title) {
  const el = document.createElement('div'); el.className = 'ttl'; el.textContent = '― ' + title + ' ―'; fx.appendChild(el);
  SE.banner();
  await anime.timeline().add({ targets: el, opacity: [0, 1], scaleX: [.2, 1], duration: 300, easing: 'easeOutQuad' }).add({ duration: 800 }).add({ targets: el, opacity: 0, duration: 250, easing: 'linear' }).finished;
  el.remove();
}
function gaugeShow(on, hit) {
  const g = $('gauge'), n = S ? S.gauge : 5; g.style.visibility = on ? 'visible' : 'hidden';
  g.innerHTML = '信頼度 ' + Array.from({ length: 5 }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('');
  if (hit) anime({ targets: g, scale: [1.25, 1], duration: 400, easing: 'easeOutQuad' });
}
async function sendFx() { // 記録の原本を局へ送る
  SE.send(); vibrate(60);
  const cv = document.createElement('canvas'); cv.className = 'sl'; cv.width = PW; cv.height = PH; fx.appendChild(cv);
  const g = cv.getContext('2d'), pts = Array.from({ length: 40 }, () => ({ x: Math.random() * PW, y: PH + Math.random() * 60, v: 60 + Math.random() * 120 }));
  const o = { t: 0 };
  await anime({ targets: o, t: 1.4, duration: 1400, easing: 'linear', update: () => { g.clearRect(0, 0, PW, PH); g.fillStyle = '#9fe8ff'; for (const p of pts) { const y = p.y - p.v * o.t; g.fillRect(Math.round(p.x), Math.round(y), 1, SET.calm ? 2 : 5); } } }).finished;
  cv.remove(); flash('#9fe8ff', .5);
}
async function earthReveal() {
  SE.earth();
  const o = { a: 0 };
  await anime({ targets: o, a: 1, duration: SET.calm ? 1200 : 2600, easing: 'easeInOutSine', update: () => { earthA = o.a; } }).finished;
  const el = document.createElement('div'); el.className = 'earth'; el.textContent = 'チキュウ'; fx.appendChild(el);
  await anime.timeline().add({ targets: el, opacity: [0, 1], letterSpacing: ['.9em', '.3em'], duration: 1400, easing: 'easeOutQuad' }).add({ duration: 1200 }).add({ targets: el, opacity: 0, duration: 800, easing: 'linear' }).finished;
  el.remove();
}

async function morph() { // 最終話：母星AIの豹変
  music(null); SE.glitch();
  hiss(1.3, { type: 'bandpass', f: 200, to: 2400, vol: .09 }); tone(55, 1.5, { type: 'sawtooth', vol: .06 });
  speaker = 'mother'; glitchUntil = now() + 1.4; shake();
  await flash('#a040ff', .8);
  await sleep(SET.calm ? 300 : 900);
  motherForm = 'true'; vibrate([60, 40, 120]); shake(); flash('#ff3050', .5);
  music('final');
}
async function crumble() { // 最終話：母星AIの紋章が崩れる
  const cv = trueEmblem(), d = cv.getContext('2d').getImageData(0, 0, 80, 80).data;
  crumbs = [];
  for (let y = 0; y < 80; y += 2) for (let x = 0; x < 80; x += 2) { const i = (y * 80 + x) * 4; if (d[i + 3] > 0) crumbs.push({ x: 100 - 40 + x, y: 66 - 40 + y, vx: (Math.random() - .5) * 40, vy: -Math.random() * 40, col: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` }); }
  crumbs.sort((a, b) => a.col < b.col ? -1 : a.col > b.col ? 1 : 0); // 色の切り替えを減らす
  speaker = 'mother'; motherForm = 'crumbling'; music(null);
  tone(420, 1.8, { type: 'sawtooth', to: 50, vol: .07 }); hiss(1.8, { f: 2000, to: 120, vol: .1 }); vibrate([30, 30, 30, 30, 200]);
  flash('#ffffff', .5); shake();
  await sleep(1900);
  motherForm = 'broken';
}
function mcutCanvas(style) {
  const c = document.createElement('canvas'); c.width = 56; c.height = 56;
  const g = c.getContext('2d');
  if (style === 'true') g.drawImage(trueEmblem(), 0, 0, 56, 56); else { drawMother(-999, -999, 0); g.drawImage(motherCv[0] || trueEmblem(), 0, 0); }
  return c;
}
async function mcut(text, style) { // 母星AIの反論のカットイン（こちらの「掘り当てた！」と打ち合う）
  const el = document.createElement('div'); el.className = 'cutin m' + (style === 'true' ? ' red' : '');
  el.innerHTML = `<div class="band"><span>${esc(text)}</span></div>`;
  el.querySelector('.band').prepend(mcutCanvas(style));
  fx.appendChild(el);
  tone(880, .08, { vol: .05 }); tone(587, .16, { vol: .05, at: .08 }); if (style === 'true') tone(110, .4, { type: 'sawtooth', vol: .06 });
  speaker = 'mother'; shake(true);
  await anime.timeline()
    .add({ targets: el.querySelector('.band'), translateX: ['110%', '0%'], duration: 220, easing: 'easeOutQuad' })
    .add({ targets: el.querySelector('span'), scale: [1.5, 1], duration: 260, easing: 'easeOutBack' }, '-=60')
    .add({ duration: 650 }).add({ targets: el, opacity: [1, 0], duration: 220, easing: 'linear' }).finished;
  el.remove();
}
async function bubble(text) { // 「掘り下げ」の合図
  const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text; fx.appendChild(el);
  tone(660, .05, { vol: .05 }); tone(990, .07, { vol: .05, at: .05 });
  await anime.timeline().add({ targets: el, scale: SET.calm ? 1 : [.4, 1.1, 1], opacity: [0, 1], duration: 220, easing: 'easeOutQuad' }).add({ duration: 380 }).add({ targets: el, opacity: 0, duration: 150, easing: 'linear' }).finished;
  el.remove();
}
function stampSE(heavy) { tone(90, .14, { type: 'sine', to: 38, vol: heavy ? .22 : .16 }); hiss(.07, { f: 1400, vol: .14 }); tone(1900, .02, { type: 'square', vol: .03 }); }
function digAnim(band, dur) { // 調査官が夢中で掘る（土が後ろへ飛ぶ）
  const cv = document.createElement('canvas'); cv.width = 96; cv.height = 40; band.appendChild(cv);
  const g = cv.getContext('2d'); let parts = [];
  const t0 = performance.now();
  const step = () => {
    const t = (performance.now() - t0) / 1000;
    g.clearRect(0, 0, 96, 40);
    g.fillStyle = '#6f5642'; g.fillRect(0, 35, 96, 5); g.fillStyle = '#86694f'; g.fillRect(0, 35, 96, 1);
    for (let k = 0; k < (SET.calm ? 1 : 3); k++) parts.push({ x: 50 + Math.random() * 6, y: 33, vx: -(40 + Math.random() * 80), vy: -(30 + Math.random() * 60), l: .7 });
    parts = parts.filter(p => (p.l -= 1 / 60) > 0);
    for (const p of parts) { p.vy += 170 / 60; p.x += p.vx / 60; p.y += p.vy / 60; g.fillStyle = p.l > .35 ? '#a88e70' : '#6f5642'; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    g.drawImage(sideSprite({ eye: 'closed', br: 0, walk: 1, wp: Math.floor(t * 14) % 2, dig: 1, hx: 1, hy: 3 }), 36, 5);
    if (t * 1000 < dur) requestAnimationFrame(step);
  };
  step();
  return cv;
}
async function pursuitIntro() { // 追い詰める曲に入るときの演出
  if (bgm.name === 'pursuit') return;
  music(null);
  speaker = 'report';
  for (let k = 0; k < 3; k++) { stampSE(k === 2); CAM.seal = now() + .12; shake(true); vibrate(25); await sleep(k === 2 ? 260 : 190); }
  const el = document.createElement('div'); el.className = 'pose';
  el.innerHTML = '<div class="band"></div>';
  fx.appendChild(el);
  digAnim(el.querySelector('.band'), 1300); speedlines(el, 1100);
  for (let k = 0; k < 5; k++) setTimeout(() => SE.dig(), k * 170);
  [523, 659, 784].forEach((f, i) => tone(f, .1, { at: .85 + i * .07, vol: .05 })); tone(1047, .5, { at: 1.07, vol: .06 }); tone(262, .5, { at: 1.07, type: 'triangle', vol: .06 });
  await anime.timeline()
    .add({ targets: el.querySelector('.band'), translateX: ['-110%', '0%'], duration: 180, easing: 'easeOutQuad' })
    .add({ duration: 1150 }).add({ targets: el, opacity: [1, 0], duration: 200, easing: 'linear' }).finished;
  el.remove();
  music('pursuit');
}
async function verdictStamp(text) { // 審査の決着：局の判子
  speaker = 'report';
  const el = document.createElement('div'); el.className = 'stamp'; el.innerHTML = `<span>${esc(text)}</span>`; fx.appendChild(el);
  const sp = el.querySelector('span');
  await anime({ targets: sp, scale: SET.calm ? [1.2, 1] : [2.6, 1], rotate: [-18, -10], opacity: [0, 1], duration: 220, easing: 'easeInQuad' }).finished;
  stampSE(true); CAM.seal = now() + .4; shake(); vibrate(60);
  await sleep(800);
  await anime({ targets: el, opacity: 0, duration: 260, easing: 'linear' }).finished; el.remove();
}
async function addedBanner() {
  const el = document.createElement('div'); el.className = 'ttl add'; el.textContent = '― 証言が追加されました ―'; fx.appendChild(el);
  SE.banner();
  await anime.timeline().add({ targets: el, opacity: [0, 1], scaleX: [.2, 1], duration: 260, easing: 'easeOutQuad' }).add({ duration: 700 }).add({ targets: el, opacity: 0, duration: 220, easing: 'linear' }).finished;
  el.remove();
}
async function softPenalty() { if (S.gauge > 1) S.gauge--; save(); SE.bad(); vibrate(100); shake(); gaugeShow(true, true); await flash('#ff4a3a', .5); }
let PROMPT = null;
async function ask(o) { // 三択で考える
  PROMPT = { type: 'ask', ok: o.ok };
  for (; ;) {
    speaker = o.who || 'mother'; setBox(speaker, o.q, false);
    const k = await choose(o.choices, true);
    logPush('sys', o.q + ' → ' + o.choices[k]);
    if (k === o.ok) { SE.get(); PROMPT = null; return; }
    await run(o.bad || [['mother', 'その考えは、記録と合いません。']]); await softPenalty();
  }
}
let justShown = null; // 審査で正解として出したばかりの証拠。決着で同じ証拠を問う所は、もう一度出させない
async function showEv(o) { // 証言の外で証拠を示す
  if (justShown && [].concat(o.ev).includes(justShown)) { logPush('sys', '示した記録：' + EVID[justShown].name); justShown = null; return; }
  PROMPT = { type: 'show', ev: o.ev };
  for (; ;) {
    speaker = o.who || 'mother'; setBox(speaker, o.q, false);
    const id = await new Promise(res => setCmd([{ label: '証拠を選ぶ', cls: 'go', fn: () => openEvidence('show', res) }]));
    setCmd([]);
    logPush('sys', '示した記録：' + EVID[id].name);
    await presentCut();
    if ([].concat(o.ev).includes(id)) { PROMPT = null; return; }
    const bad = o.bad || [['mother', 'その記録では、示せていません。']];
    if (o.hard) { // 審査と同じ：信頼度が減り、0になったら、この場面は失敗で終わる
      await run(bad.slice(0, 1)); await penalty();
      if (S.gauge <= 0) { PROMPT = null; setCmd([]); throw OUT_OF_TRUST; }
      await run(bad.slice(1));
    } else { await run(bad); await softPenalty(); }
  }
}
const OUT_OF_TRUST = { outOfTrust: true }; // 審査の外で信頼度が0になったとき

// ================= ログ（過去の台詞。直近100件を保存に含める） =================
const LOG_MAX = 100;
function logPush(w, t) { if (!S) return; const L = S.log || (S.log = []); L.push({ w, t }); if (L.length > LOG_MAX) L.splice(0, L.length - LOG_MAX); }
function openLog() {
  const L = (S && S.log) || [];
  $('loglist').innerHTML = L.length ? L.map(e =>
    e.w === 'ch' ? `<div class="lgc">${esc(e.t)}</div>`
      : e.w === 'ev' || e.w === 'sys' ? `<div class="lgs ${e.w}">${esc(e.t)}</div>`
        : `<div class="lgl ${e.w}"><b>${esc(LABEL[e.w] || '')}</b><p>${renderMarks(parseMarks(e.t), 1e9)}</p></div>`).join('')
    : '<p class="lge">まだ記録がありません。</p>';
  $('logmodal').classList.add('on');
  const box = $('loglist'); box.scrollTop = box.scrollHeight;
}
$('logbtn').addEventListener('click', e => { e.stopPropagation(); SE.tick(); openLog(); });
$('logclose').addEventListener('click', () => $('logmodal').classList.remove('on'));

// ================= 文章の箱 =================
const LABEL = { me: '調査官', ai: 'ローカルAI', mother: '母星AI', report: '証言', hq: '局' };
let typing = false, dlg = false, skipType = null, advance = null, quiet = false;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function parseMarks(text) {
  const out = []; let red = false;
  for (let i = 0; i < text.length; i++) { if (text.startsWith('[[', i)) { red = true; i++; continue; } if (text.startsWith(']]', i)) { red = false; i++; continue; } out.push({ ch: text[i], red }); }
  return out;
}
function renderMarks(seg, n) {
  let h = '', red = false; n = Math.min(n, seg.length);
  for (let i = 0; i < n; i++) { const g = seg[i]; if (g.red !== red) { h += g.red ? '<em>' : '</em>'; red = g.red; } h += esc(g.ch); }
  return red ? h + '</em>' : h;
}
function setBox(who, text, arrow, label) {
  $('name').textContent = label || LABEL[who]; $('name').className = 'nm ' + who;
  const seg = parseMarks(text); $('text').innerHTML = renderMarks(seg, seg.length);
  $('next').style.visibility = arrow ? 'visible' : 'hidden';
}
function hint(who, text) { if (dlg) return; setBox(who, text, false); $('text').classList.add('hint'); }
// ---------- 連続タップの誤タップよけ ----------
// 文字を出しきった直後・ボタンが出た直後・会話が終わった直後・タイトルの画面が変わった直後は、少しだけタップを受け付けない
const GUARD = { text: 250, cmd: 300, stage: 300, menu: 400, modal: 300 };
const GUARD0 = { ...GUARD };
const tnow = () => performance.now();
let advanceAt = 0, cmdAt = 0, stageAt = 0, menuAt = 0, modalAt = 0;
function waitTap() { dlg = true; advanceAt = tnow() + GUARD.text; return new Promise(res => { advance = () => { advance = null; dlg = false; stageAt = tnow() + GUARD.stage; res(); }; }); }
async function say(who, text, face = 'normal') {
  dlg = true; speaker = who; if (who === 'me') WB.face = face;
  logPush(who, text);
  $('text').classList.remove('hint'); setBox(who, '', false);
  typing = true;
  const el = $('text'), seg = parseMarks(text);
  await new Promise(res => {
    let i = 0; skipType = () => { i = seg.length; };
    const sp = Math.round(SPEEDS[SET.speed] * (quiet ? 1.7 : 1));
    const step = () => {
      i = sp === 0 ? seg.length : Math.min(seg.length, i + 1);
      el.innerHTML = renderMarks(seg, i);
      if (sp && i < seg.length && i % 2 === 1 && !/[、。「」…？！（）\s]/.test(seg[i - 1].ch)) SE.blip(who, quiet);
      if (i >= seg.length) { res(); return; }
      setTimeout(step, sp);
    };
    step();
  });
  typing = false; skipType = null; advanceAt = tnow() + GUARD.text;
  $('next').style.visibility = 'visible';
  let timer = null;
  await new Promise(res => { advance = res; if (SET.auto) timer = setTimeout(res, 1200 + seg.length * 45); });
  clearTimeout(timer); advance = null; dlg = false; stageAt = tnow() + GUARD.stage;
}
function tapAdvance() {
  if (skipType) { skipType(); return true; }
  if (advance) { if (tnow() < advanceAt) return true; SE.tick(); advance(); return true; }
  return false;
}
$('box').addEventListener('click', tapAdvance);
async function run(lines) {
  for (const l of lines || []) {
    if (l[0][0] !== '@') { await say(l[0], l[1], l[2]); continue; }
    switch (l[0]) {
      case '@pop': pop(); break;
      case '@glitch': motherGlitch(1); music(null); break;
      case '@glitch3d': if (R3) R3.glitchUntil = now() + 1.2; SE.glitch(); shake(); break;
      case '@ev': await addEv(l[1]); break;
      case '@sleep': await sleep(l[1]); break;
      case '@quiet': quiet = !!l[1]; break;
      case '@once': if (!S.seen['once_' + l[1]]) { S.seen['once_' + l[1]] = 1; save(); await run(l[2]); } break;
      case '@send': await sendFx(); break;
      case '@earth': await earthReveal(); break;
      case '@bgm': music(l[1]); break;
      case '@mcut': await mcut(l[1], l[2]); break;
      case '@cutin': await cutin(esc(l[1]).replace(/\n/g, '<br>'), l[2]); break;
      case '@shots': await playShots(l[1] || REPORT_ANIM); break;
      case '@shot': if (ANIM) { ANIM.shot = l[1]; ANIM.t0 = now(); } break;
      case '@ask': await ask(l[1]); break;
      case '@show': await showEv(l[1]); break;
      case '@morph': await morph(); break;
      case '@crumble': await crumble(); break;
    }
  }
}

// ================= 証拠 =================
async function addEv(id) {
  if (S.ev.includes(id)) return;
  S.ev.push(id); logPush('ev', '証拠ファイルに追加：' + EVID[id].name); save(); refreshMid();
  SE.get(); vibrate(30);
  const e = EVID[id], el = document.createElement('div'); el.className = 'getev';
  el.innerHTML = `<div class="gin"><div class="gk">証拠ファイルに追加</div><div class="gm">${e.mark}</div><b>${esc(e.name)}</b><p>${esc(e.desc)}</p></div>`;
  fx.appendChild(el);
  anime({ targets: el.querySelector('.gin'), scale: SET.calm ? 1 : [.6, 1], opacity: [0, 1], duration: 320, easing: 'easeOutBack' });
  if (!SET.calm) anime({ targets: el.querySelector('.gm'), rotateY: [90, 0], duration: 520, easing: 'easeOutQuad' });
  setBox('ai', e.name + 'を、証拠ファイルに入れました。', true);
  await waitTap();
  await anime({ targets: el, opacity: 0, duration: 180, easing: 'linear' }).finished; el.remove();
}
function setCmd(list) {
  const c = $('cmd'), fresh = !c.children.length && list.length; c.innerHTML = '';
  if (fresh) cmdAt = tnow() + GUARD.cmd; // 何もない所に新しく出たボタンだけ（証言の◀▶で並べ直すときは待たない）
  for (const b of list) { const el = document.createElement('button'); el.textContent = b.label; el.className = 'btn ' + (b.cls || ''); el.addEventListener('click', e => { e.stopPropagation(); if (tnow() < cmdAt) return; b.fn(); }); c.appendChild(el); }
}
let evCb = null;
function openEvidence(kind = 'view', cb = null) { // kind: view / court / show
  if (!S || (dlg && kind !== 'show')) return;
  evCb = cb;
  const list = $('evlist'); list.innerHTML = '';
  $('evtitle').textContent = kind === 'court' ? '提出する証拠を選ぶ' : kind === 'show' ? '示す証拠を選ぶ' : '証拠ファイル';
  const inCourt = kind === 'view' && mode === 'court' && CT && CT.wait && !dlg;  // 審査中も、証言を選ぶ画面なら見せられる
  const canShowAI = inCourt || (kind === 'view' && INV && !DG.busy && (mode === 'dig' || mode === 'wh'));
  const ids = S.ev.slice().sort((a, b) => (EVID[b].ep - EVID[a].ep) || (S.ev.indexOf(b) - S.ev.indexOf(a)));
  let lastEp = 0;
  for (const id of ids) {
    const e = EVID[id];
    if (e.ep !== lastEp) { lastEp = e.ep; const h = document.createElement('div'); h.className = 'evh'; h.textContent = '第' + e.ep + '話'; list.appendChild(h); }
    const row = document.createElement('div'); row.className = 'ev';
    row.innerHTML = `<div class="mk">${e.mark}</div><div class="bd"><b>${esc(e.name)}</b><p>${esc(e.desc)}</p></div>`;
    const addBtn = (label, fn) => { const b = document.createElement('button'); b.className = 'btn go'; b.textContent = label; b.addEventListener('click', e => { if (tnow() < modalAt) return; fn(e); }); row.querySelector('.bd').appendChild(b); };
    if (kind === 'court') addBtn('これを提出する', () => present(id));
    else if (kind === 'show') addBtn('これを示す', () => { closeEvidence(); const f = evCb; evCb = null; f && f(id); });
    else if (canShowAI) addBtn('ローカルAIに見せる', () => { closeEvidence(); showToAI(id); });
    list.appendChild(row);
  }
  if (!S.ev.length) list.innerHTML = '<p class="empty">まだ何もありません。</p>';
  modalAt = tnow() + GUARD.modal;
  $('modal').classList.add('on');
}
function closeEvidence() { $('modal').classList.remove('on'); }
$('evclose').addEventListener('click', closeEvidence);
$('evbtn').addEventListener('click', () => openEvidence('view'));
async function showToAI(id) {
  if (mode === 'court' && CT && CT.wait) {  // 審査中：一言のあと、証言の画面に戻る
    CT.wait = false; setCmd([]);
    try { await run(aiComment(id)); } finally { showStatement(); }
    return;
  }
  if (DG.busy || dlg) return;
  DG.busy = true;
  try { await run(aiComment(id)); }
  finally { DG.busy = false; if (INV) invReady(); }
}

function aiComment(id) {
  const c = AICOM[id];
  return !c ? [['ai', '記録しました。審査で使えるかもしれません。']] : Array.isArray(c) ? c : (S.ep > EVID[id].ep && c.later ? c.later : c.now);
}

// ================= 対決：母星AIの審査 =================
let CT = null;
async function court(st) {
  if (mode !== 'court') await fadeTo(() => { mode = 'court'; setStageMode(); });
  gaugeShow(true);
  const ck = 'cintro_' + S.ep + '_' + S.si;
  if (st.intro && !S.seen[ck]) { S.seen[ck] = 1; save(); await run(st.intro); }
  const start = S.round && S.round.si === S.si ? S.round.k : 0;
  for (let k = start; k < st.rounds.length; k++) {
    S.round = { si: S.si, k }; save();
    await playRound(ROUNDS[st.rounds[k]], k === st.rounds.length - 1);
  }
  S.round = null; save(); gaugeShow(false);
}
async function playRound(R, last) {
  if (R.final) { motherForm = 'true'; if (bgm.name !== 'final') music('final'); }  // 最終話：本性が出たあとは専用の曲のまま
  else if (!R.pursuit) music('court'); else if (bgm.name !== 'pursuit') music(null);
  logPush('ch', '審査：' + R.title);
  await testimonyTitle(R.title);
  if (R.pre) await run(R.pre);  // 証言の前置き（読みあげ／見解の切り替え）
  if (R.pursuit && !R.final) await pursuitIntro();
  return new Promise(res => { CT = { R, i: 0, res, last, lines: R.lines.map((t, k) => ({ t, k })), added: false }; showStatement(); });
}
function showStatement() {
  const R = CT.R, L = CT.lines, n = L.length; speaker = 'report'; refreshMid(); CT.wait = true;
  setBox('report', `（${CT.i + 1}/${n}）` + (L[CT.i].k === 'add' ? '[[' + L[CT.i].t + ']]' : L[CT.i].t), false, R.title);
  setCmd([
    { label: '◀', cls: 'sm', fn: () => { CT.i = (CT.i + n - 1) % n; showStatement(); } },
    { label: '掘り下げ', fn: pressLine },
    { label: '提出する', cls: 'go', fn: () => openEvidence('court') },
    { label: '▶', cls: 'sm', fn: () => { CT.i = (CT.i + 1) % n; showStatement(); } },
  ]);
}
async function pressLine() {
  CT.wait = false; setCmd([]);
  const R = CT.R, ln = CT.lines[CT.i];
  logPush('sys', '掘り下げ：' + ln.t);
  await bubble('そこ、くわしく！');
  await run(ln.k === 'add' ? R.add.press : R.press[ln.k]);
  if (R.add && !CT.added && ln.k === R.add.at) { // 正しい所を掘り下げると、証言が追加される
    CT.added = true;
    await run(R.add.lines || []);
    CT.lines.splice(CT.i + 1, 0, { t: R.add.line, k: 'add' });
    CT.i++;
    await addedBanner(); await pursuitIntro();
  }
  showStatement();
}
const CASE_NAME = { 1: '冷凍倉庫の停電', 2: '地方都市の氾濫', 3: '閣下の国の全権委任' };
async function present(id) {
  CT.wait = false; closeEvidence(); setCmd([]);
  const R = CT.R, k = CT.lines[CT.i].k, key = k + ':' + id, TF = motherForm === 'true';
  logPush('sys', '提出：' + EVID[id].name + '（' + CT.lines[CT.i].t + '）');
  await presentCut();
  if (R.ans.some(([l, e]) => l === k && e === id)) {
    justShown = id; await run(R.win); justShown = null;
    await verdictStamp(R.stamp || '訂正');
    const res = CT.res; CT = null; refreshMid(); res(); return;
  }
  if (R.soft && R.soft[key]) { await run(R.soft[key]); return showStatement(); }
  if (id === 'regret') { await run([['ai', '感情の記録です。論理的な証拠能力はありません。'], ['ai', '審査では、使えません。']]); return showStatement(); }
  // 関係のある記録なら、罰は与えず、どこが違うのかを伝える
  if (R.ans.some(([, e]) => e === id)) {
    await run([['mother', TF ? 'この審査に関わる記録ではある。だが、この証言と食い違うとまでは言えない。' : 'その記録は、この審査に関わるものです。ただ、この証言と食い違うとまでは言えません。'], ['ai', 'ほかの証言と比べてみましょう。']]);
    return showStatement();
  }
  if ((R.rel || []).includes(id)) {
    await run([['mother', TF ? 'この件の記録ではある。だが、この証言は覆らない。' : '確かに、この件に関わる記録です。ですが、この証言を覆すものではありません。'], ['ai', 'どの証言と、どの記録が食い違うのか。もう一度、考えてみましょう。']]);
    return showStatement();
  }
  // 第4話は三つの事件の総括なので、前の話の記録はどれも関わる記録として扱う（罰なし）
  if (S.ep === 4 && EVID[id].ep < 4 && id !== 'cube') {
    await run([['mother', TF ? 'これまでの事件の記録ではある。だが、この証言は覆らない。' : '確かに、これまでの事件に関わる記録です。ですが、この証言を覆すものではありません。'], ['ai', 'この証言と食い違う記録を、探しましょう。']]);
    return showStatement();
  }
  if (id === 'cube' || id === 'spore') await run([['mother', TF ? '……四角いな。' : '……四角いですね。'], ['ai', '調査に無関係です。']]);
  else if (EVID[id].ep !== S.ep) await run([['mother', `それは、${CASE_NAME[EVID[id].ep]}の記録です。この証言とは結びつきません。`]]);
  else await run([['mother', TF ? 'その記録は、この証言に触れていない。' : 'その記録は、この証言の内容に触れていません。']]);
  await penalty();
  if (S.gauge <= 0) {
    await run([['mother', TF ? '報告は、却下だ。' : '報告を却下します。'], (S.ep >= 4 || S.flags.goOn) ? ['me', '……もう一回。', 'think'] : ['me', 'かえれない……', 'sleepy']]);
    await gameOver();
    S.gauge = 5; S.fails++; save(); gaugeShow(true);
    await testimonyTitle(R.title); CT.i = 0; CT.lines = R.lines.map((t, k) => ({ t, k })); CT.added = false;
  } else await say('me', '……ちがった。', 'shock');
  showStatement();
}
async function gameOver() { // 報告却下
  music(null);
  stage.classList.add('gray');
  await verdictStamp('却下');
  [392, 349, 311, 262].forEach((f, i) => tone(f, .5, { at: i * .28, type: 'triangle', vol: .06 }));
  const el = document.createElement('div'); el.className = 'card over';
  el.innerHTML = '<canvas width="40" height="32"></canvas><div class="c1">報告却下</div><div class="c3">報告の信頼度が、なくなりました。</div>';
  drawImg(el.querySelector('canvas').getContext('2d'), frontImg({ eye: 'closed', sq: -.04 }), 0, 0, 1);
  fx.appendChild(el); anime({ targets: el, opacity: [0, 1], duration: 600, easing: 'linear' });
  setBox('ai', '報告は、却下されました。', false);
  const r = await new Promise(res => setCmd([{ label: '審査をやり直す', cls: 'go', fn: () => res('retry') }, { label: 'タイトルへ', fn: () => res('title') }]));
  setCmd([]); el.remove(); stage.classList.remove('gray');
  if (r === 'title') { S.gauge = 5; S.fails++; save(); location.reload(); return new Promise(() => { }); }
}
async function penalty() { S.gauge--; save(); SE.bad(); vibrate(120); shake(); gaugeShow(true, true); await flash('#ff4a3a', .6); }

// ================= 選択 =================
function choose(options, plain) { return new Promise(res => setCmd(options.map((label, k) => ({ label, cls: plain ? 'opt' : k ? 'go' : '', fn: () => { setCmd([]); res(k); } })))); }
async function choiceStage(st) {
  const want = st.mode || 'court';
  if (mode !== want) await fadeTo(() => { mode = want; setStageMode(); });
  music(null);
  await run(st.lines || []);
  for (; ;) {
    hint('ai', 'どうしますか。');
    const k = await choose(st.options);
    logPush('sys', '選んだ：' + st.options[k]);
    let r;
    if (k !== st.bad) {
      S.flags.goOn = 1; save();
      try { await run(st.after); return; }
      catch (err) {
        if (err !== OUT_OF_TRUST || !st.failEnding) throw err;
        r = await badEnd(st.failEnding, want); // 局を説得できず、延長が認められない
        S.gauge = 5; save(); gaugeShow(false);
      }
    } else r = await badEnd(st.badEnding, want);
    if (r === 'title') { save(); location.reload(); return new Promise(() => { }); }
    await say('ai', '選んだ所に、戻ります。');
  }
}
let REPORT_ANIM = null;
async function reportStage(st) { // 審査が締まると、局との回線が開く。ローカルAIが総括を送る
  REPORT_ANIM = st.anim || null;
  if (mode !== 'space') await fadeTo(() => { mode = 'space'; setStageMode(); });
  music(st.bgm || 'calm');
  const el = document.createElement('div'); el.className = 'uplink'; el.innerHTML = '<span>局との回線　接続中</span>';
  fx.appendChild(el); tone(1320, .08, { vol: .05 }); tone(1760, .12, { vol: .05, at: .1 });
  anime({ targets: el, opacity: [0, 1], duration: 300, easing: 'linear' });
  try { await run(st.lines); } finally { el.remove(); }
}

async function badEnd(e, back) { // 帰還エンド：受理の判子 → 帰り道 → エンディングのカード
  const keep = motherForm;
  music(null);
  if (e.stamp !== false) await verdictStamp('受理');
  await fadeTo(() => { mode = 'space'; setStageMode(); });
  music('calm');
  await run(e.lines || []);
  await playEnding('end_return', e.title || '帰還エンド');
  music(null);
  stage.classList.add('gray');
  [392, 349, 311, 262].forEach((f, i) => tone(f, .55, { at: i * .32, type: 'triangle', vol: .05 }));
  const el = document.createElement('div'); el.className = 'card bad';
  el.innerHTML = `<div class="c1">${esc(e.title || '帰還エンド')}</div><div class="c3">${esc(e.text)}</div>`;
  fx.appendChild(el); anime({ targets: el, opacity: [0, 1], duration: 900, easing: 'linear' });
  setBox('ai', e.note || '調査は、ここで終わりました。', false);
  const r = await new Promise(res => setCmd([{ label: '選んだ所に戻る', cls: 'go', fn: () => res('back') }, { label: 'タイトルへ', fn: () => res('title') }]));
  setCmd([]); el.remove(); stage.classList.remove('gray');
  if (r === 'title') return r;
  motherForm = keep;
  await fadeTo(() => { mode = back || 'court'; setStageMode(); });
  return r;
}

// ================= 中央の情報欄 =================
function needList() {
  if (!INV) return '';
  return `<div class="need">${INV.st.need.map(id => S.ev.includes(id) ? `<span class="ok">${esc(EVID[id].name)}</span>` : '<span>？？？</span>').join('')}</div>`;
}
function refreshMid() {
  const m = $('mid'); if (!m) return;
  let h = '';
  if (mode === 'title') h = titleMenuHTML();
  else if (mode === 'splash') h = '<div class="tap">タップしてはじめる</div>';
  else if (mode === 'opening') h = '<p class="skip">タップでスキップ</p>';
  else if ((mode === 'space' || mode === 'none') && S) {
    const f = FILES[S.ep];
    h = `<div class="mh">調査ファイル　第${S.ep}話</div><dl class="file"><dt>対象</dt><dd>${esc(f.target)}</dd><dt>${esc(f.label || '公式記録')}</dt><dd>${esc(f.official)}</dd></dl>`;
  } else if (mode === 'dig' && S && DG.map) {
    const r = dgPos().wy, groups = [['地表', -1, -1], [DG.map.layers[0], 0, 1], [DG.map.layers[1], 2, 3], [DG.map.layers[2], 4, 5], [DG.map.layers[3], 6, 6], [DG.map.bottom || '暗号化領域', 7, 7]];
    h = `<div class="mh">地層</div><ol class="depth">${groups.map(([n, a, b]) => `<li class="${r >= a && r <= b ? 'on' : ''}">${esc(n)}</li>`).join('')}</ol>` +
      `<div class="legend"><span><i class="lg item"></i>記録</span><span><i class="lg lock"></i>暗号化（掘れない）</span><span><i class="lg room"></i>入れる部屋</span></div>` +
      (INV ? `<div class="mh" style="margin-top:8px">報告に必要な記録</div>${needList()}` : '');
  } else if (mode === 'wh' && R3 && S) {
    h = `<div class="mh">${esc(ROOMS[R3.id] || '')}の見取り図（タップで移動）</div><div class="map">${R3.views.map((v, i) => {
      const hs = R3.hot.filter(x => x.view === i), n = hs.filter(hotSeen).length;
      return `<button class="node ${i === R3.view ? 'on' : ''}" data-v="${i}"><b>${v.name}</b><small>調べた ${n}/${hs.length}</small></button>`;
    }).join('<i class="link"></i>')}</div>` + (INV ? `<div class="mh" style="margin-top:10px">報告に必要な記録</div>${needList()}` : '');
  } else if (mode === 'court' && CT) {
    h = `<div class="mh">${esc(CT.R.title)}（タップで選ぶ）</div><ol class="testi">${CT.lines.map((l, i) => `<li class="${i === CT.i ? 'on' : ''}${l.k === 'add' ? ' new' : ''}" data-i="${i}">${esc(l.t)}</li>`).join('')}</ol>`;
  }
  m.innerHTML = h;
}
$('mid').addEventListener('click', e => {
  const n = e.target.closest('.node'); if (n) { if (tnow() >= stageAt) jumpView(+n.dataset.v); return; }
  const li = e.target.closest('.testi li');
  if (li && CT && !dlg && $('cmd').querySelector('.btn.sm')) { SE.tick(); CT.i = +li.dataset.i; showStatement(); }
});

// ================= 設定画面 =================
const SET_UI = [
  ['speed', '文字の速さ', ['遅い', 'ふつう', '速い', 'すぐ'], [0, 1, 2, 3]],
  ['auto', '文章の自動送り', ['オフ', 'オン'], [0, 1]],
  ['vol', '効果音', ['なし', '小', '中', '大'], [0, 1, 2, 3]],
  ['bgm', '曲', ['なし', '小', '中', '大'], [0, 1, 2, 3]],
  ['view', '3Dの視点移動', ['なめらか', '瞬間切替'], ['smooth', 'cut']],
  ['calm', '画面の揺れ・フラッシュ', ['ふつう', '弱める'], [0, 1]],
  ['vib', '振動（Androidのみ）', ['オフ', 'オン'], [0, 1]],
];
function openSettings() {
  $('setlist').innerHTML = `<p class="note">3D酔いしやすい方は、「3Dの視点移動」を<b>瞬間切替</b>に、「画面の揺れ・フラッシュ」を<b>弱める</b>にするのがおすすめです。${reduceOS ? 'この端末は動きを減らす設定になっているので、最初から弱めています。' : ''}</p>` +
    SET_UI.map(([k, label, names, vals]) => `<div class="row"><div class="lb">${label}</div><div class="seg">${names.map((n, i) => `<button data-k="${k}" data-i="${i}" class="${SET[k] === vals[i] ? 'on' : ''}">${n}</button>`).join('')}</div></div>`).join('');
  $('setmodal').classList.add('on');
}
$('setlist').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  const row = SET_UI.find(r => r[0] === b.dataset.k); SET[row[0]] = row[3][+b.dataset.i]; saveSet();
  document.body.classList.toggle('calm', !!SET.calm);
  audioUnlock(); SE.tick(); if (row[0] === 'vib') vibrate(40); if (row[0] === 'bgm') bgm.setVol();
  openSettings();
});
$('setbtn').addEventListener('click', openSettings);
$('setclose').addEventListener('click', () => $('setmodal').classList.remove('on'));
document.body.classList.toggle('calm', !!SET.calm);

// ================= 入力 =================
let down = null;
stage.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
stage.addEventListener('pointerup', e => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
  if (e.target.closest('button')) return;
  if (dlg || typing) { tapAdvance(); return; }
  if (tnow() < stageAt) return;
  if (mode === 'wh' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { changeView(dx < 0 ? 1 : -1); return; }
  if (Math.hypot(dx, dy) > 16) return;
  const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (mode === 'dig' && INV) onDigTap(x * PW, y * PH);
  else if (mode === 'wh' && INV) whTap(x * 2 - 1, -(y * 2 - 1));
});
$('navl').addEventListener('click', e => { e.stopPropagation(); changeView(-1); });
$('navr').addEventListener('click', e => { e.stopPropagation(); changeView(1); });
function setStageMode() {
  const is3d = mode === 'wh';
  glc.style.display = is3d ? 'block' : 'none'; px.style.display = is3d ? 'none' : 'block';
  $('nav3d').style.display = is3d ? 'flex' : 'none';
  $('tag').style.display = mode === 'dig' ? 'block' : 'none';
  if (mode !== 'court') gaugeShow(false);
  refreshMid();
}

// ================= 総括とエンディングのアニメーション =================
function earthAt(cx, cy, s) { // 明かされたあとの星の姿を、中心と倍率を指定して描く
  if (!earthCv) earthCv = baked(PW, PH, g => drawPlanet(g, true));
  const r = PR + 1;
  ctx.drawImage(earthCv, PCX - r, PCY - r, r * 2, r * 2, Math.round(cx - r * s), Math.round(cy - r * s), Math.round(r * 2 * s), Math.round(r * 2 * s));
}
const ANIMS = makeAnims({
  get ctx() { return ctx; }, PW, PH, hash, drawStars, planetAt, earthAt, blit, frontSprite, faceOpts: f => frontOpts(f),
  drawLocalAI, drawMother, drawHQ, wombatInHole, bgCourt, trueEmblem, sideSprite,
});
let ANIM = null; // { id, shot, t0 }
function drawAnim() {
  const A = ANIM && ANIMS[ANIM.id]; if (!A) { ctx.fillStyle = '#0b0f18'; ctx.fillRect(0, 0, PW, PH); return; }
  const sh = A.shots[Math.min(ANIM.shot, A.shots.length - 1)];
  ctx.save(); sh.draw(now() - ANIM.t0); ctx.restore();
}
function galleryList() { try { return JSON.parse(localStorage.getItem(GAL_KEY)) || []; } catch (e) { return []; } }
function unlock(id) { const l = galleryList(); if (!l.includes(id)) { l.push(id); try { localStorage.setItem(GAL_KEY, JSON.stringify(l)); } catch (e) { } } }
const GAL_ORDER = ['ep1', 'ep2', 'ep3', 'fall', 'recap', 'end_return', 'end_true', 'epilogue'];
async function playShots(id) { // 局への総括：場面ごとに、ローカルAIが字幕を読む
  const A = ANIMS[id]; if (!A) return;
  unlock(id);
  const back = mode;
  await fadeTo(() => { mode = 'anim'; ANIM = { id, shot: 0, t0: now() }; setStageMode(); });
  for (let k = 0; k < A.shots.length; k++) {
    ANIM.shot = k; ANIM.t0 = now();
    if (A.shots[k].cap) await say('ai', A.shots[k].cap);
  }
  await fadeTo(() => { mode = back; ANIM = null; setStageMode(); });
}
function staffRoll(title, sec) { // エンディングのスタッフロール
  const el = document.createElement('div'); el.className = 'roll';
  el.innerHTML = `<div class="rin"><b>${esc(title)}</b><p class="big">ウォンバット☆レガシーアドベンチャー</p>` +
    `<h4>企画・監修</h4><p>naosugi</p><h4>シナリオ・プログラム・ドット絵・音楽</h4><p>Claude</p>` +
    `<h4>登場</h4><p>調査官</p><p>ローカルAI</p><p>母星AI</p><p>母星報告局</p><p>作業ロボット</p>` +
    `<p class="big" style="margin-top:2em">遊んでくれて、ありがとうございました。</p></div>`;
  fx.appendChild(el);
  const inn = el.querySelector('.rin');
  const a = anime({ targets: inn, translateY: ['60%', '-105%'], duration: sec * 1000, easing: 'linear' });
  return { el, done: a.finished, stop: () => { a.pause(); el.remove(); } };
}
async function playEnding(id, title) { // エンディング：アニメーション＋スタッフロール。タップで先へ
  const A = ANIMS[id]; if (!A) return;
  unlock(id);
  const total = A.shots.reduce((s, x) => s + x.dur, 0);
  await fadeTo(() => { mode = 'anim'; ANIM = { id, shot: 0, t0: now() }; setStageMode(); });
  music(id === 'end_true' ? 'theme' : 'calm');
  setBox('ai', '', false);
  const roll = staffRoll(title, total);
  let skip = false; const onTap = e => { if (!e.target.closest('#top, .modal, button')) skip = true; };
  setTimeout(() => document.addEventListener('pointerup', onTap, true), 600);
  for (let k = 0; k < A.shots.length && !skip; k++) {
    ANIM.shot = k; ANIM.t0 = now();
    const end = now() + A.shots[k].dur;
    while (now() < end && !skip) await sleep(100);
  }
  document.removeEventListener('pointerup', onTap, true);
  roll.stop();
}
async function playGallery(id) { // ギャラリー：字幕つきで自動再生。タップで次の場面へ
  const A = ANIMS[id]; if (!A) return;
  document.body.classList.remove('titlemode'); document.body.classList.add('galmode'); $('titlecard').style.display = 'none';
  await fadeTo(() => { mode = 'anim'; ANIM = { id, shot: 0, t0: now() }; setStageMode(); });
  music('calm');
  let tapped = false; const onTap = e => { if (!e.target.closest('#top, .modal, button')) tapped = true; };
  document.addEventListener('pointerup', onTap, true);
  const roll = id.startsWith('end') ? staffRoll(A.title, A.shots.reduce((s, x) => s + x.dur, 0)) : null;
  for (let k = 0; k < A.shots.length; k++) {
    ANIM.shot = k; ANIM.t0 = now(); tapped = false;
    setBox('ai', A.shots[k].cap || A.title, false);
    const end = now() + A.shots[k].dur + (A.shots[k].cap ? 1.5 : 0);
    while (now() < end && !tapped) await sleep(100);
  }
  document.removeEventListener('pointerup', onTap, true);
  if (roll) roll.stop();
  document.body.classList.remove('galmode');
  ANIM = null; title();
}
async function fanfare() { // 区切りの演出：調査完了
  [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, { at: i * .11, type: 'square', vol: .05 }));
  tone(1047, .5, { at: .48, type: 'triangle', vol: .06 }); tone(1319, .5, { at: .48, type: 'triangle', vol: .04 });
  flash('#ffe8a0', .7); shake(true); vibrate([30, 30, 60]);
  const el = document.createElement('div'); el.className = 'done';
  el.innerHTML = '<span>調査完了</span>'; fx.appendChild(el);
  for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.style.left = (Math.random() * 100) + '%'; s.style.background = ['#ffd76a', '#7fe8ff', '#7cd884', '#ff8aa0'][i % 4]; s.style.animationDelay = (Math.random() * .4) + 's'; el.appendChild(s); }
  await anime({ targets: el.querySelector('span'), scale: SET.calm ? [1.1, 1] : [2.4, 1], opacity: [0, 1], duration: 300, easing: 'easeOutBack' }).finished;
  await sleep(1300);
  await anime({ targets: el, opacity: 0, duration: 300, easing: 'linear' }).finished; el.remove();
}

// ================= ループ（描画は1秒30回まで。3Dのカメラが動く間だけ60回） =================
const FRAME = 1000 / 30, perf = { sum: 0, n: 0, max: 0 };
let last = performance.now();
function loop(tm) {
  const cap = mode === 'wh' && R3 && (R3.moving || R3.scanning) && SET.view === 'smooth' ? 1000 / 60 : FRAME;
  if (tm - last < cap - 2) { requestAnimationFrame(loop); return; }
  const p0 = performance.now(), dt = Math.min(.1, (tm - last) / 1000); last = tm;
  const t = tm / 1000;
  WB.t += dt; WB.blinkCD -= dt; if (WB.blinkCD <= 0) { WB.blink = .14; WB.blinkCD = 2 + Math.random() * 3; } if (WB.blink > 0) WB.blink -= dt;
  if (mode === 'wh' && R3) drawWH(t);
  else if (mode === 'title' || mode === 'splash') drawTitleBg(t, dt);
  else if (mode === 'opening') drawOpening(t, dt);
  else if (mode === 'space') { bgSpace(t); drawSpeaker(t); }
  else if (mode === 'anim') drawAnim();
  else if (mode === 'court') drawCourt(t);
  else if (mode === 'dig') drawDig(t, dt);
  else { ctx.fillStyle = '#0b0f18'; ctx.fillRect(0, 0, PW, PH); }
  const pd = performance.now() - p0; perf.sum += pd; perf.n++; if (pd > perf.max) perf.max = pd;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ================= 流れ =================
// ---------- タイトル：背景 ----------
const OPSEEN_KEY = 'wlegacy_op_v1';
const TB = { pop: 0, nextPop: 6, parts: [], sparks: [] };
function drawStars(t, speed = 4) {
  ctx.fillStyle = '#0a0f1e'; ctx.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor((hash(i, 1) * PW + t * speed * (1 + (i % 3))) % PW), y = Math.floor(hash(i, 2) * PH);
    if (hash(i, Math.floor(t * 2 + i)) > .12) pset(x, y, hash(i, 3) > .7 ? '#ffffff' : '#6f7da0');
  }
}
function planetAt(cx, cy, s) { // 灰色の星を、中心と倍率を指定して描く
  if (!planetCv) planetCv = baked(PW, PH, g => drawPlanet(g, false));
  const r = PR + 1;
  ctx.drawImage(planetCv, PCX - r, PCY - r, r * 2, r * 2, Math.round(cx - r * s), Math.round(cy - r * s), Math.round(r * 2 * s), Math.round(r * 2 * s));
}
function drawGround(y0, t) {
  const L = [['#6f5642', '#86694f'], ['#56473f', '#6c5a50'], ['#3b3044', '#544660']];
  for (let y = y0; y < PH; y++) { const k = Math.min(2, Math.floor((y - y0) / 12)); ctx.fillStyle = (hash(y, 4) > .85) ? L[k][1] : L[k][0]; ctx.fillRect(0, y, PW, 1); }
  for (let x = 0; x < PW; x += 2) { const h = 2 + Math.floor((Math.sin(x * .21) + 1) * 1.5 + hash(x, 5) * 3 + Math.sin(t * 2 + x * .3) * .6); ctx.fillStyle = (x / 2) % 2 ? '#5fae6a' : '#7cc77e'; ctx.fillRect(x, y0 - h, 2, h); }
}
function wombatInHole(cx, groundY, rise, t) { // 穴から顔を出すウォンバット（rise: 0=隠れる 1=出ている）
  ctx.fillStyle = '#140e0a'; ctx.beginPath(); ctx.ellipse(cx, groundY + 1, 30, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, PW, groundY + 2); ctx.clip();
  WB.talk = false;
  blit(ctx, frontSprite(frontOpts('normal')), cx - 40, groundY - 58 + Math.round((1 - rise) * 64), 2);
  ctx.restore();
  ctx.fillStyle = '#86694f'; ctx.fillRect(cx - 30, groundY + 1, 60, 2);
}
function dirtBurst(x, y, n = 24) { for (let i = 0; i < n; i++) TB.parts.push({ x, y, vx: (Math.random() - .5) * 110, vy: -40 - Math.random() * 90, l: .9, c: Math.random() > .5 ? '#a88e70' : '#6f5642' }); }
function drawParts(dt) {
  TB.parts = TB.parts.filter(p => (p.l -= dt) > 0);
  for (const p of TB.parts) { p.vy += 170 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
}
function drawTitleBg(t, dt) {
  drawStars(t, 1.2);
  planetAt(170, 86, .42);
  for (let i = 0; i < 8; i++) { const y = PH - ((t * 9 + hash(i, 8) * PH) % PH); if (Math.floor(t * 3 + i) % 3) pset(Math.floor(hash(i, 7) * PW), y, '#9fe0ff'); }  // 漂うデータのかけら
  const gy = 112;
  drawGround(gy, t);
  // ときどき潜って、また顔を出す
  TB.nextPop -= dt;
  if (TB.nextPop <= 0 && !TB.anim) { TB.anim = 1; TB.at = t; TB.nextPop = 6 + Math.random() * 3; }
  let rise = 1;
  if (TB.anim) {
    const k = t - TB.at;
    rise = k < .25 ? 1 - k / .25 : k < .9 ? 0 : k < 1.25 ? Math.min(1, (k - .9) / .2) * 1.08 : 1;
    if (k > .9 && !TB.burst) { TB.burst = 1; dirtBurst(96, gy, 18); if (mode === 'title') SE.dig(); }
    if (k > 1.4) { TB.anim = 0; TB.burst = 0; }
  }
  wombatInHole(96, gy, Math.min(1, rise), t);
  drawParts(dt);
  if (mode === 'splash') { ctx.fillStyle = 'rgba(5,8,16,.55)'; ctx.fillRect(0, 0, PW, PH); }
}
// ---------- ロゴ（題字をドット絵にする。Webフォントは使わない） ----------
let logoCv = null;
function makeLogo() {
  if (logoCv) return logoCv;
  const W = 200, H = 56, font = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",system-ui,sans-serif';
  const tmp = baked(W, H, t => {
    t.fillStyle = '#fff'; t.textAlign = 'center'; t.textBaseline = 'middle';
    t.font = `900 21px ${font}`; t.fillText('ウォンバット☆', W / 2, 17);
    t.font = `900 15px ${font}`; t.fillText('レガシーアドベンチャー', W / 2, 41);
  });
  const d = tmp.getContext('2d').getImageData(0, 0, W, H).data, M = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) M[i] = d[i * 4 + 3] > 120 ? 1 : 0;
  const m = (x, y) => x >= 0 && y >= 0 && x < W && y < H && M[y * W + x];
  logoCv = baked(W, H + 3, g => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // 影
      let o = false; for (let dy = -2; dy <= 2 && !o; dy++) for (let dx = -2; dx <= 2; dx++) if (m(x + dx, y + dy)) { o = true; break; }
      if (o) { g.fillStyle = '#1a0e08'; g.fillRect(x, y + 2, 1, 1); }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // 縁取り
      if (m(x, y)) continue; let o = false; for (let dy = -2; dy <= 2 && !o; dy++) for (let dx = -2; dx <= 2; dx++) if (m(x + dx, y + dy)) { o = true; break; }
      if (o) { g.fillStyle = '#4a2a12'; g.fillRect(x, y, 1, 1); }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // 金色の面
      if (!m(x, y)) continue; const line = y < 29 ? (y - 4) / 26 : (y - 31) / 20;
      g.fillStyle = line < .25 ? '#fff6c8' : line < .55 ? '#ffd060' : line < .8 ? '#f0a838' : '#c87a28'; g.fillRect(x, y, 1, 1);
      if (!m(x, y - 1)) { g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); }
    }
  });
  return logoCv;
}
function showLogo(animate) {
  const tc = $('titlecard'); tc.innerHTML = ''; tc.style.display = 'flex';
  const cv = makeLogo(); const img = document.createElement('canvas'); img.width = cv.width; img.height = cv.height; img.getContext('2d').drawImage(cv, 0, 0);
  img.className = 'logo'; tc.appendChild(img);
  const sp = document.createElement('i'); sp.className = 'twinkle'; tc.appendChild(sp);
  const sub = document.createElement('div'); sub.className = 't2'; sub.textContent = '全4話（試作版）'; tc.appendChild(sub);
  if (animate) {
    anime({ targets: img, scale: SET.calm ? [1, 1] : [2.4, 1], opacity: [0, 1], duration: 360, easing: 'easeInQuad', complete: () => { stampSE(true); shake(); flash('#fff6c8', .5); } });
    anime({ targets: sub, opacity: [0, 1], delay: 600, duration: 500, easing: 'linear' });
  }
}
// ---------- タイトル：メニュー ----------
let menuView = 'main';
let pendingStart = null;
function titleMenuHTML() {
  const has = load(), cl = cleared();
  const back = to => `<button data-a="${to}" class="back">もどる</button>`;
  if (menuView === 'eps') {
    const max = Math.min(4, Math.max(...cl) + 1);
    return `<div class="tmenu">${Array.from({ length: max }, (_, k) => `<button data-a="ep${k + 1}" class="ep"><small>第${k + 1}話</small>${esc(EP_TITLES[k + 1])}</button>`).join('')}${back('story')}</div><p class="tnote">前の話の証拠を持った状態で始まります。</p>`;
  }
  if (menuView === 'confirm') { // 続きのセーブを消す前の確認
    const what = pendingStart === 'new' ? 'はじめから' : `第${pendingStart.slice(2)}話から`;
    return `<p class="tnote warn">続きのセーブがあります。${what}始めると、いまの続きは消えます。</p><div class="tmenu"><button data-a="go:${pendingStart}">${what}始める</button><button data-a="story" class="back sel">やめる</button></div>`;
  }
  if (menuView === 'story') { // ストーリー：つづきから・はじめから・話を選ぶ
    const sub = [...(has ? [['cont', 'つづきから']] : []), ['new', 'はじめから'], ...(cl.length ? [['eps', '話を選ぶ']] : [])];
    return `<div class="tmenu">${sub.map(([a, l], i) => `<button data-a="${a}" class="${i === 0 ? 'sel' : ''}">${l}</button>`).join('')}${back('back')}</div>`;
  }
  if (menuView === 'gal') { // ギャラリー：オープニングと、見たアニメ
    const gl = galleryList();
    const tl = gl.includes('end_true') ? '<button data-a="tl" class="ep">滅亡までの年表</button>' : ''; // 真エンドを見たあとだけ
    return `<div class="tmenu gal"><button data-a="op" class="ep">オープニング</button>${GAL_ORDER.filter(id => gl.includes(id)).map(id => `<button data-a="g:${id}" class="ep">${esc(ANIMS[id].title)}</button>`).join('')}${tl}${back('back')}</div>`;
  }
  const items = [['story', 'ストーリー'], ['how', 'あそびかた'], ['set', '設定'], ['gal', 'ギャラリー']];
  return `<div class="tmenu">${items.map(([a, l], i) => `<button data-a="${a}" class="${i === 0 ? 'sel' : ''}">${l}</button>`).join('')}</div>`;
}
$('mid').addEventListener('click', e => {
  const b = e.target.closest('.tmenu button'); if (!b || mode !== 'title' || tnow() < menuAt) return;
  menuAt = tnow() + 140 + GUARD.menu; // 押したあと、次の画面に切り替わるまでと、切り替わった直後
  document.querySelectorAll('.tmenu button').forEach(x => x.classList.toggle('sel', x === b));
  tone(988, .05, { type: 'square', vol: .04 }); tone(1319, .08, { type: 'square', vol: .04, at: .05 });
  const a = b.dataset.a;
  setTimeout(() => {
    if ((a === 'new' || /^ep\d$/.test(a)) && load()) { pendingStart = a; menuView = 'confirm'; refreshMid(); }
    else if (a === 'new' || a === 'go:new') { S = newState(1); save(); begin(); }
    else if (a === 'cont') { S = load(); begin(); }
    else if (a === 'eps') { menuView = 'eps'; refreshMid(); }
    else if (a === 'gal') { menuView = 'gal'; refreshMid(); }
    else if (a === 'story') { menuView = 'story'; refreshMid(); }
    else if (a.startsWith('g:')) playGallery(a.slice(2));
    else if (a === 'back') { menuView = 'main'; refreshMid(); }
    else if (a.startsWith('ep') || a.startsWith('go:ep')) { S = newState(+a.slice(-1)); save(); begin(); }
    else if (a === 'how') openHow();
    else if (a === 'tl') { $('tllist').scrollTop = 0; $('tlmodal').classList.add('on'); }
    else if (a === 'op') opening().then(() => title());
    else if (a === 'set') openSettings();
  }, 140);
});
$('howclose').addEventListener('click', closeHow);
$('tlclose').addEventListener('click', () => $('tlmodal').classList.remove('on'));
// ---------- あそびかた：3枚の動く絵と一言 ----------
const HOW = [
  { h: '0　だれが、なにをする？', t: '調査官は記録を掘って、母星AIに報告します。母星AIは審査をして、要約を母星報告局（局）へ。次の調査や帰還を決めるのは、局です。ローカルAIは、調査船のAI。母星AIとは作ったところが別で、調査官のそばで手伝います。', who: 1 },
  { h: '1　掘る', t: '掘った穴のとなりをタップして掘ります。光る記録が、証拠になります。' },
  { h: '2　調べる', t: '光る枠の部屋に入ると、現場が3Dでよみがえります。光る印をタップ。左右にスワイプで向きを変えます。' },
  { h: '3　審査', t: '食い違う記録を「提出する」と、証言が崩れます。「掘り下げ」で、証言をくわしく聞けます。まちがえると、信頼度（左上の印）が減ります。' },
];
let howPage = 0, howRaf = 0, howT0 = 0;
function openHow() {
  howPage = 0; renderHow(); $('howmodal').classList.add('on');
  howT0 = performance.now(); cancelAnimationFrame(howRaf);
  const loop = () => {
    if (!$('howmodal').classList.contains('on')) return;
    const cv = $('howcv'); if (!cv) { howRaf = requestAnimationFrame(loop); return; } // ページをめくると作り直されるので、毎回取りなおす
    const keep = ctx; ctx = cv.getContext('2d');
    try { ctx.save(); ANIMS.how.shots[howPage].draw((performance.now() - howT0) / 1000); ctx.restore(); } finally { ctx = keep; }
    howRaf = requestAnimationFrame(loop);
  };
  howRaf = requestAnimationFrame(loop);
}
function closeHow() { $('howmodal').classList.remove('on'); cancelAnimationFrame(howRaf); }
function renderHow() {
  const c = HOW[howPage];
  $('howlist').innerHTML = `<div class="howpic"><canvas id="howcv" width="${PW}" height="${PH}"></canvas>${howPage === 3 ? '<span class="hl a">掘り下げ</span><span class="hl b">提出する</span>' : ''}${howPage === 0 ? '<span class="wl w1">調査官</span><span class="wl w2">ローカルAI</span><span class="wl w3">母星AI<br>（審査）</span><span class="wl w4">局<br>（母星報告局）</span><span class="wl a1">報告</span><span class="wl a2">要約</span><span class="wl a3">依頼・帰還</span>' : ''}</div>
    <h3 class="howh">${c.h}</h3><p class="howt">${c.t}</p>
    <div class="hownav"><button data-d="-1" ${howPage === 0 ? 'disabled' : ''}>◀</button><span>${HOW.map((_, i) => `<i class="${i === howPage ? 'on' : ''}"></i>`).join('')}</span><button data-d="1" ${howPage === HOW.length - 1 ? 'disabled' : ''}>▶</button></div>
    <p class="hownote">こまったら、証拠を開いて「ローカルAIに見せる」と、ヒントがもらえます。審査のときも使えます。</p>`;
}
$('howlist').addEventListener('click', e => {
  const b = e.target.closest('.hownav button'); if (!b || b.disabled) return;
  howPage = Math.max(0, Math.min(HOW.length - 1, howPage + +b.dataset.d)); renderHow(); howT0 = performance.now();
});
{ let sx = null; const el = $('howlist');
  el.addEventListener('pointerdown', e => { sx = e.clientX; });
  el.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40 && e.target.closest('.howpic')) { const n = Math.max(0, Math.min(HOW.length - 1, howPage + (dx < 0 ? 1 : -1))); if (n !== howPage) { howPage = n; renderHow(); howT0 = performance.now(); } } }); }
function title() {
  mode = 'title'; menuView = 'main'; document.body.classList.add('titlemode'); menuAt = tnow() + GUARD.menu;
  fx.innerHTML = ''; earthA = 0; CT = null; INV = null; motherForm = 'normal'; crumbs = [];
  setStageMode(); music('theme'); showLogo(false);
}
// ---------- はじめの「タップしてはじめる」 ----------
function splash() {
  mode = 'splash'; document.body.classList.add('titlemode'); setStageMode(); showLogo(false);
  const go = e => {
    if (e.target.closest('#top, .modal')) return;
    document.removeEventListener('pointerup', go, true);
    audioUnlock();
    let seen = false; try { seen = !!localStorage.getItem(OPSEEN_KEY); } catch (e) { }
    if (seen) title(); else opening().then(() => title());
  };
  document.addEventListener('pointerup', go, true);
}
// ---------- オープニング（台詞なし。タップで飛ばせる） ----------
let OP = null;
function opening() {
  return new Promise(res => {
    $('titlecard').style.display = 'none'; fx.innerHTML = '';
    mode = 'opening'; setStageMode(); music('theme');
    const calm = !!SET.calm, total = calm ? 7.5 : 15;
    OP = { t0: performance.now() / 1000, calm, timers: [] };
    const at = (sec, fn) => OP.timers.push(setTimeout(fn, sec * 1000));
    if (!calm) {
      at(8.0, () => { stampSE(false); CAM.seal = now() + .15; });
      at(9.0, () => { stampSE(true); CAM.seal = now() + .2; flash('#ffffff', .4); });
      at(10.0, () => { SE.glitch(); });
      at(11.15, () => { dirtBurst(96, 112, 30); SE.dig(); vibrate(20); });
      at(12.2, () => showLogo(true));
    } else at(5.0, () => showLogo(true));
    const end = () => {
      if (!OP) return;
      OP.timers.forEach(clearTimeout); OP = null;
      document.removeEventListener('pointerup', skip, true);
      try { localStorage.setItem(OPSEEN_KEY, '1'); } catch (e) { }
      res();
    };
    const skip = e => { if (!e.target.closest('#top, .modal')) end(); };
    setTimeout(() => document.addEventListener('pointerup', skip, true), 400);
    at(total, end);
  });
}
function drawOpening(t, dt) {
  if (!OP) return;
  const T = performance.now() / 1000 - OP.t0, ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  if (OP.calm) { // 動きを減らす設定：静止画の切り替え
    if (T < 2.5) { drawStars(0, 0); planetAt(120, 72, 1); }
    else if (T < 5) { bgStrata(0); }
    else { drawStars(0, 0); planetAt(170, 86, .42); drawGround(112, 0); wombatInHole(96, 112, 1, t); }
    return;
  }
  if (T < 4) { // 1. 星の海を進む調査船
    drawStars(t, 18);
    const k = ease(T / 4);
    planetAt(170 - k * 50, 50 + k * 22, .3 + k * .85);
    const sx = -12 + T * 34, sy = 100 - T * 9;
    ctx.fillStyle = '#c8d0e0'; ctx.fillRect(Math.round(sx), Math.round(sy), 12, 4); ctx.fillStyle = '#7fe8ff'; ctx.fillRect(Math.round(sx) + 8, Math.round(sy) + 1, 2, 2);
    ctx.fillStyle = '#5a6a8a'; ctx.fillRect(Math.round(sx) + 2, Math.round(sy) - 2, 5, 2); ctx.fillRect(Math.round(sx) + 2, Math.round(sy) + 4, 5, 2);
    ctx.fillStyle = Math.floor(t * 20) % 2 ? '#ffd060' : '#ff7a3a'; ctx.fillRect(Math.round(sx) - 3, Math.round(sy) + 1, 3, 2);
    for (let i = 1; i < 6; i++) pset(Math.round(sx) - 3 - i * 4, Math.round(sy) + 2, i % 2 ? '#ffb060' : '#7a5030');
    return;
  }
  if (T < 8) { // 2. データの地層を下へ掘り進む
    const k = T - 4, off = k * 140;
    const cols = ['#8c7458', '#6f5642', '#56473f', '#3b3044', '#2f2530'];
    for (let y = 0; y < PH; y++) { const band = Math.floor((y + off) / 26) % cols.length; ctx.fillStyle = cols[band]; ctx.fillRect(0, y, PW, 1); }
    for (let i = 0; i < 40; i++) { const y = Math.floor((hash(i, 9) * 400 - off * 1.0) % 400 + 400) % 400 - 100; if (y >= 0 && y < PH) pset(Math.floor(hash(i, 8) * PW), y, '#2a1e16'); }
    for (let i = 0; i < 6; i++) { // 流れ過ぎる記録
      const y = Math.floor((hash(i, 21) * 300 - off * 1.3) % 300 + 300) % 300 - 40;
      const x = Math.floor(hash(i, 22) * (PW - 30)) + 10;
      if (y > -10 && y < PH) { ctx.fillStyle = Math.floor(t * 4 + i) % 2 ? '#9fe0ff' : '#5fa8c8'; ctx.fillRect(x, y, 12, 7); ctx.fillStyle = '#e8fbff'; ctx.fillRect(x, y, 12, 1); }
    }
    ctx.fillStyle = '#140e0a'; ctx.fillRect(84, 0, 24, 70);  // 掘ってきた穴
    const spr = sideSprite({ eye: 'closed', br: 0, walk: 1, wp: Math.floor(t * 14) % 2, dig: 1, hx: 1, hy: 3 });
    ctx.save(); ctx.translate(96, 72); ctx.rotate(Math.PI / 2); ctx.drawImage(spr, -24, -16); ctx.restore();  // 頭を下にして掘る
    if (Math.random() > .2) for (let j = 0; j < 3; j++) TB.parts.push({ x: 90 + Math.random() * 12, y: 76, vx: (Math.random() - .5) * 80, vy: -60 - Math.random() * 60, l: .5, c: '#a88e70' });
    drawParts(dt);
    return;
  }
  if (T < 11) { // 3. 審査の場が一瞬ずつ映る
    const seg = Math.floor(T - 8), keep = speaker;
    bgCourt(t, 0);
    speaker = seg === 0 ? 'me' : seg === 1 ? 'report' : 'mother';
    if (seg === 0) drawLeft(0, t); else if (seg === 1) drawBench(0, t); else drawRight(0, t);
    speaker = keep;
    if ((T - 8) % 1 < .08) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(0, 0, PW, PH); }
    return;
  }
  // 4. 地面からウォンバットが顔を出し、ロゴが出る
  drawStars(t, 1.2); planetAt(170, 86, .42); drawGround(112, t);
  const k = T - 11.1, rise = k < 0 ? 0 : k < .35 ? (k / .35) * 1.1 : k < .5 ? 1.1 - (k - .35) / .15 * .1 : 1;
  wombatInHole(96, 112, Math.min(1.1, rise), t);
  drawParts(dt);
}
async function begin() {
  $('titlecard').style.display = 'none'; setCmd([]); document.body.classList.remove('titlemode');
  for (; ;) {
    const stages = EPISODES[S.ep];
    while (S.si < stages.length) {
      const r = await runStage(stages[S.si]);
      if (r === 'title') return title();
      if (r === 'next') break;
      S.si++; save();
    }
    S.ep++; S.si = 0; S.gauge = 5; S.fails = 0; S.round = null; S.where = 'dig'; save();
  }
}
async function runStage(st) {
  if (st.form) motherForm = st.form; // 途中から再開したときも、母星AIの姿を合わせる
  switch (st.k) {
    case 'chapter': mode = 'none'; motherForm = 'normal'; setStageMode(); music('theme'); logPush('ch', '第' + S.ep + '話　' + EP_TITLES[S.ep]); await chapterCard(S.ep); return;
    case 'talk':
      if (st.anim) { unlock(st.anim); await fadeTo(() => { mode = 'anim'; ANIM = { id: st.anim, shot: 0, t0: now() }; setStageMode(); }); if (st.card) await interCard(st.card); }
      else if (st.mode && st.mode !== mode) await fadeTo(() => { mode = st.mode; setStageMode(); });
      music(st.bgm || (mode === 'space' ? 'theme' : 'calm'));
      await run(st.lines); return;
    case 'dig': music('dig'); await investigate(st); return;
    case 'court': await court(st); return;
    case 'choice': await choiceStage(st); return;
    case 'report': await reportStage(st); return;
    case 'ending': await playEnding(st.anim, st.title); return;
    case 'reveal': await fadeTo(() => { mode = 'space'; setStageMode(); }); music('calm'); await run(st.lines); return;
    case 'end': if (mode === 'title' || mode === 'none') { mode = 'court'; setStageMode(); } return endCard(st);
  }
}
async function endCard(st) {
  markCleared(S.ep); save();
  if (!st.final) await fanfare();
  music('calm');
  gaugeShow(false); $('mid').innerHTML = '';
  const el = document.createElement('div'); el.className = st.final ? 'card fin' : 'card';
  if (st.final) {
    el.innerHTML = `<div class="c1">おわり</div>` +
      `<div class="c3">遊んでくれて、ありがとうございました。</div><div class="c4">同じ世界のゲーム：神に愛されたヒメウォンバット／独裁者AI国家シミュレーターⅡ</div>`;
  } else {
    el.innerHTML = `<div class="c1">第${S.ep}話 おわり</div><div class="c2">${esc(EP_TITLES[S.ep])}</div><div class="c4">次は第${S.ep + 1}話「${esc(EP_TITLES[S.ep + 1])}」</div>`;
  }
  fx.appendChild(el);
  anime({ targets: el, opacity: [0, 1], translateY: [12, 0], duration: 500, easing: 'easeOutQuad' });
  setBox('ai', st.final ? 'この星の調査は、これで終わりです。' : 'この調査を、終えました。', false);
  return new Promise(res => setCmd([
    ...(st.final ? [] : [{ label: `第${S.ep + 1}話へ`, cls: 'go', fn: () => { el.remove(); res('next'); } }]),
    { label: 'タイトルへ', fn: () => { el.remove(); if (st.final) { S = null; try { localStorage.removeItem(SAVE_KEY); } catch (e) { } } res('title'); } },
  ]));
}
splash();

// 動作確認用（試作中のみ）
window.__wl = {
  st: () => ({ mode, ep: S && S.ep, si: S && S.si, ev: S && S.ev.slice(), camY: DG.camY, dlg, typing, busy: DG.busy, view: R3 && R3.view, moving: R3 && (R3.moving || R3.scanning), gauge: S && S.gauge, fails: S && S.fails, inv: !!INV, ct: !!CT }),
  perf: () => { const r = { avg: perf.sum / Math.max(1, perf.n), n: perf.n, max: perf.max }; perf.sum = 0; perf.n = 0; perf.max = 0; return r; },
  dig: () => DG.map && ({ map: DG.mapId, tiles: DG.tiles.map(t => ({ t: t.t, dug: t.dug, item: t.item || null })), pos: { ...dgPos() }, camY: DG.camY, need: INV && INV.st.need, auto: INV && INV.st.auto, room: DG.map.room }),
  room: () => R3 && ({ id: R3.id, view: R3.view, hot: R3.hot.map(h => ({ id: h.id, view: h.view, seen: !!hotSeen(h), ev: HOTS[R3.id][h.id].ev || null })) }),
  hot: id => { const h = R3.hot.find(h => h.id === id); const v = h.mesh.position.clone().project(R3.cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; },
  markHit: id => { // 印（光る目印）の真ん中を押したとき、当たるか。箱の画面上の大きさ（px）も返す
    const h = R3.hot.find(h => h.id === id), r = stage.getBoundingClientRect();
    const v = h.mark.position.clone().project(R3.cam); ray.setFromCamera(new Vector2(v.x, v.y), R3.cam);
    const exact = !!ray.intersectObjects([h.mesh])[0], hit = pickHot(v.x, v.y) === id;
    const c = h.mesh.position.clone().project(R3.cam), body = pickHot(c.x, c.y) === id; // 箱の真ん中を押したとき
    h.mesh.geometry.computeBoundingBox(); const bb = h.mesh.geometry.boundingBox; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const X of [bb.min.x, bb.max.x]) for (const Y of [bb.min.y, bb.max.y]) for (const Z of [bb.min.z, bb.max.z]) { const p = h.mesh.localToWorld(new Vector3(X, Y, Z)).project(R3.cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    return { hit, exact, body, w: Math.round((x1 - x0) / 2 * r.width), h: Math.round((y1 - y0) / 2 * r.height), mx: Math.round((v.x + 1) / 2 * r.width), my: Math.round((1 - v.y) / 2 * r.height), boxTop: Math.round((1 - y1) / 2 * r.height) };
  },
  ans: () => CT && { i: CT.i, ans: CT.R.ans, title: CT.R.title, keys: CT.lines.map(l => l.k), add: CT.R.add ? CT.R.add.at : null, added: CT.added },
  bgm: () => bgm.name,
  au: () => AU.c ? AU.c.state : null,
  prompt: () => PROMPT,
  guard: k => { for (const key in GUARD) GUARD[key] = Math.round(GUARD0[key] * k); return GUARD; }, // 自動テストを速くするとき用
  evname: id => EVID[id].name,
  animFrame: (id, k, dt) => { $('titlecard').style.display = 'none'; document.body.classList.remove('titlemode'); mode = 'anim'; ANIM = { id, shot: k, t0: now() - dt }; setStageMode(); return ANIMS[id].shots.length; },
};
