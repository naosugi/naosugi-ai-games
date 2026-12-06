// 3Dの再構成空間：どの場所も「まっすぐな通路＋両側に並ぶもの＋奥の壁」の形で作る
import {
  Scene, PerspectiveCamera, Color, Fog, HemisphereLight, DirectionalLight,
  BoxGeometry, PlaneGeometry, MeshLambertMaterial, MeshBasicMaterial, Mesh, InstancedMesh,
  Object3D, CanvasTexture, NearestFilter, Sprite, SpriteMaterial,
  BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, SRGBColorSpace,
  Plane, Vector3, AdditiveBlending, DoubleSide
} from 'three';
import { hash } from './sprites.js';

export const GLW = 256, GLH = 192;
const BAYS = []; for (let z = 4; z >= -28; z -= 2) BAYS.push(z);
const STD_VIEWS = [
  { pos: [0, 1.55, 7.5], look: [0, 1.2, -4], wb: [0.55, 0.42, 4.3] },
  { pos: [-0.3, 1.5, -5.5], look: [1.9, 1.35, -12.5], wb: [0.15, 0.42, -8.6] },
  { pos: [0, 1.6, -25.8], look: [0, 1.0, -31.2], wb: [0.15, 0.42, -28.3] },
];
// 調べる所の置き場（どの場所でも同じ位置にして、操作を覚えやすくする）
const SLOT = {
  A: { view: 0, pos: [-2.35, 1.4, 1.5], size: [1.3, 3, 4], mark: [-1.75, 2.2, 1.5] },
  A2: { view: 0, pos: [0.95, 0.75, 1.2], size: [0.9, 1.5, 0.9], mark: [0.95, 1.75, 1.2] },
  B: { view: 1, pos: [1.8, 1.45, -12.5], size: [0.6, 1.0, 0.9], mark: [1.6, 2.0, -12.5] },
  B2: { view: 1, pos: [1.6, 0.8, -15.2], size: [0.9, 1.6, 1.0], mark: [1.5, 1.85, -15.2] },
  C: { view: 2, pos: [-1.25, 1.25, -31.2], size: [1.2, 1.5, 0.6], mark: [-1.25, 2.15, -31.1] },
  D: { view: 2, pos: [1.3, 0.6, -30.5], size: [1.8, 1.4, 1.2], mark: [1.3, 1.55, -30.4] },
};

export const SCENES = {
  warehouse: {
    names: ['入口', '通路', '機械室'], bg: '#9db4c4', fog: [5, 27], floor: '#55606a', wall: '#6c7780', line: '#c9b45a',
    hemi: ['#eef6ff', '#3a3028', 1.6], dir: 1.1, unit: 'shelf', parts: { color: '#ffffff', vy: -0.004, n: 160 },
    props: [
      { s: [.04, .5, .3], p: [1.8, 1.45, -12.5], c: '#e8ecef' }, { s: [.05, .34, .05], p: [1.78, 1.43, -12.5], c: '#e04a3a', basic: 1 },
      { s: [.95, 1.25, .25], p: [-1.25, 1.25, -31.35], c: '#5f7a6c' },
      { s: [.09, .09, .05], p: [-1.55, 1.6, -31.2], c: '#5aff8a', basic: 1 }, { s: [.09, .09, .05], p: [-1.35, 1.6, -31.2], c: '#ff5a4a', basic: 1, blink: 1 },
      { s: [.09, .09, .05], p: [-1.15, 1.6, -31.2], c: '#5aff8a', basic: 1 }, { s: [.09, .09, .05], p: [-0.95, 1.6, -31.2], c: '#5aff8a', basic: 1 },
      { s: [1.5, 1.2, .95], p: [1.3, .6, -30.6], c: '#b8a050' }, { s: [.3, .2, .02], p: [1.0, .95, -30.11], c: '#f4f1e6' },
      { s: [.04, .5, .4], p: [1.86, 1.55, 4.6], c: '#f4f1e6' }, { s: [.05, .08, .08], p: [1.84, 1.62, 4.5], c: '#d03a3a', basic: 1 },
      { s: [.04, .4, .6], p: [1.86, 2.3, -10.4], c: '#cfe0ea' },
      { s: [.4, .3, .35], p: [-0.35, .15, -30.3], c: '#7a6a50' },
    ],
    noise: { p: [2.1, 1.0, -29.2], ry: -Math.PI / 2.4 }, glitch: 6,
    hot: { shelf: 'A', thermo: 'B', panel: 'C', gen: 'D',
      calendar: { view: 0, pos: [1.8, 1.55, 4.6], size: [.4, .8, .8], mark: [1.6, 2.05, 4.6] },
      sign: { view: 1, pos: [1.8, 2.3, -10.4], size: [.4, .7, .9], mark: [1.6, 2.8, -10.4] },
      stool: { view: 2, pos: [-0.35, .2, -30.3], size: [.7, .6, .7], mark: [-0.35, .7, -30.1] } },
  },
  control: {
    names: ['入口', 'ラック列', '中央制御'], bg: '#1e2a3c', fog: [6, 28], floor: '#323c4c', wall: '#283244', line: '#3fb0d0',
    hemi: ['#c8e0ff', '#141a22', 2.2], dir: 1.0, unit: 'rack', parts: { color: '#7fe8ff', vy: 0.003, n: 120 },
    props: [
      { s: [.5, 1.6, .7], p: [1.75, .8, -12.5], c: '#3a4458' }, { screen: [.02, .45, .55], p: [1.49, 1.25, -12.5], ry: 0, seed: 3 },
      { s: [.5, 1.4, .5], p: [0.95, .7, 1.2], c: '#3a4458' }, { s: [.52, .05, .52], p: [0.95, 1.2, 1.2], c: '#ff7a66', basic: 1, blink: 1 },
      { s: [3.2, 2.0, .1], p: [-0.2, 1.8, -31.45], c: '#10161f' }, { screen: [2.9, 1.7, .02], p: [-0.2, 1.8, -31.38], seed: 7, face: 'z' },
      { s: [1.6, 0.9, 1.0], p: [1.3, .45, -30.4], c: '#2c3546' }, { s: [1.0, .05, .6], p: [1.3, .92, -30.4], c: '#3fb0d0', basic: 1, blink: 1 },
      { s: [.5, 1.2, .6], p: [1.75, .6, -15.2], c: '#3a4458' }, { s: [.02, .15, .15], p: [1.49, 1.0, -15.2], c: '#ffe14a', basic: 1 },
      { s: [.12, .02, .12], p: [1.0, .91, -30.2], c: '#5a3a2a', basic: 1 },
    ],
    glitch: 4,
    hot: { racks: 'A', dc: 'A2', council: 'B', prio: { view: 2, pos: [-0.2, 1.8, -31.3], size: [3, 2, .4], mark: [-0.2, 2.95, -31.2] },
      sticky: 'B2', cup: { view: 2, pos: [1.1, 1.0, -30.2], size: [.8, .5, .8], mark: [1.1, 1.4, -30.2] } },
  },
  library: {
    names: ['受付', '閲覧室', '廃棄室'], bg: '#3b302a', fog: [4, 25], floor: '#4a3a2e', wall: '#2e2420', line: '#a08060',
    hemi: ['#ffe8c8', '#2a1e18', 1.4], dir: .8, unit: 'book', parts: { color: '#ffd890', vy: -0.0012, n: 140 },
    props: [
      { s: [.6, .9, .5], p: [0.95, .45, 1.2], c: '#5a4030' }, { s: [.7, .18, .5], p: [0.95, .99, 1.2], c: '#e8dcc0' },
      { s: [1.0, .75, .8], p: [1.6, .38, -15.2], c: '#5a4030' }, { s: [.3, .01, .4], p: [1.6, .76, -15.2], c: '#f4ecd8', basic: 1 },
      { s: [.5, 1.3, .6], p: [1.75, .65, -12.5], c: '#3a2e28' }, { screen: [.02, .4, .5], p: [1.44, 1.2, -12.5], seed: 11 },
      { s: [.6, 1.2, .5], p: [1.3, .6, -30.6], c: '#3a2e28' }, { screen: [.02, .4, .45], p: [1.0, 1.05, -30.6], seed: 5 },
      { s: [.5, .4, .14], p: [1.72, 1.1, 3.0], c: '#c03a2a' }, { s: [.02, .25, .04], p: [1.78, 2.0, -10.2], c: '#ffe0a0', basic: 1 },
    ],
    noise: { p: [-1.25, .7, -30.9], ry: 0, big: 1 }, glitch: 3,
    hot: { dlist: 'A2', books: 'A', meeting: 'B', summary: 'B2', discard: 'C', metric: 'D',
      overdue: { view: 0, pos: [1.95, 1.1, 3.0], size: [.6, .6, .6], mark: [1.65, 1.6, 3.0] },
      bookmark: { view: 1, pos: [1.9, 1.85, -10.2], size: [.5, .6, .6], mark: [1.65, 2.35, -10.2] } },
  },
  residence: {
    names: ['廊下', '執務室', '通信室'], bg: '#2c2824', fog: [4, 25], floor: '#5a3a30', wall: '#3a302a', line: '#b08a50',
    hemi: ['#fff0dc', '#1e1814', 1.3], dir: .8, unit: 'cabinet', parts: { color: '#d8c8a8', vy: -0.0008, n: 90 },
    props: [
      { s: [1.4, .75, .8], p: [1.5, .38, -12.8], c: '#6a4a30' }, { s: [.25, .3, .25], p: [1.5, .9, -12.5], c: '#8a2a20', stamp: 1 },
      { s: [.2, .02, .28], p: [1.75, .76, -12.2], c: '#f4ecd8', basic: 1 }, { s: [.2, .02, .28], p: [1.75, .78, -12.2], c: '#efe4cc', basic: 1 },
      { s: [3.2, 2.2, .1], p: [-0.6, 1.8, -31.45], c: '#0e141c' }, { screen: [3.0, 2.0, .02], p: [-0.6, 1.8, -31.38], seed: 13, face: 'z', star: 1 },
      { s: [1.2, 1.1, .8], p: [1.3, .55, -30.4], c: '#30383a' }, { screen: [.9, .5, .02], p: [1.3, 1.25, -30.0], seed: 17, face: 'z' },
      { s: [.5, .7, .5], p: [0.95, .35, 1.2], c: '#4a3a2a' }, { s: [.32, .14, .24], p: [0.95, .78, 1.2], c: '#d0a040' },
      { s: [.05, .9, .7], p: [-1.86, 2.2, -13.0], c: '#b08a40' }, { s: [.04, .7, .5], p: [-1.84, 2.2, -13.0], c: '#2a2420' }, // 額縁は左の壁（机の目印と重ならないように）
      { s: [.45, .5, .45], p: [0.2, .25, -29.4], c: '#5a4030' }, { s: [.45, .5, .45], p: [-0.5, .25, -29.4], c: '#5a4030' },
    ],
    glitch: 2,
    hot: { cab: 'A', desk: { view: 1, pos: [1.5, .8, -12.6], size: [1.6, 1.2, 1.2], mark: [1.5, 1.75, -12.6] }, comms: { view: 2, pos: [-0.6, 1.8, -31.3], size: [3, 2.2, .4], mark: [-0.6, 3.0, -31.2] }, radio: 'D',
      medal: 'A2', frame: { view: 1, pos: [-1.8, 2.2, -13.0], size: [.4, 1.0, .9], mark: [-1.6, 2.85, -13.0] },
      chair: { view: 2, pos: [-0.15, .3, -29.4], size: [1.3, .7, .7], mark: [-0.15, .85, -29.4] } },
  },
  station: { // 河川観測所
    names: ['入口', '観測室', '機器室'], bg: '#1a2630', fog: [5, 26], floor: '#2a3a44', wall: '#22303a', line: '#5ab8d8',
    hemi: ['#d8f0ff', '#2a3a48', 2.3], dir: .8, unit: 'rack', parts: { color: '#9fd8ff', vy: -0.012, n: 150 },
    props: [
      { s: [.6, .8, .5], p: [0.95, .4, 1.2], c: '#4a5a66' }, { s: [.35, .04, .25], p: [0.95, .82, 1.2], c: '#e8e0c8', basic: 1 },
      { s: [.5, 1.3, .6], p: [1.75, .65, -12.5], c: '#2a3640' }, { screen: [.02, .5, .55], p: [1.44, 1.25, -12.5], seed: 31 },
      { s: [.22, .34, .16], p: [1.55, .17, -15.0], c: '#d8b020' }, { s: [.22, .34, .16], p: [1.55, .17, -15.4], c: '#d8b020' },
      { s: [1.2, 1.1, .8], p: [-1.25, .55, -30.9], c: '#2a3640' }, { screen: [.8, .5, .02], p: [-1.25, 1.25, -30.48], seed: 37, face: 'z', blink: 1 },
      { s: [1.2, .9, .9], p: [1.3, .45, -30.5], c: '#3a4a56' }, { s: [.08, 2.4, .08], p: [1.75, 1.2, -30.0], c: '#e8e8e8' },
      { s: [.12, .03, .12], p: [1.75, 1.5, -30.0], c: '#ff4040', basic: 1 },
    ],
    glitch: 2,
    hot: { rack: 'A', dutylog: 'A2', level: 'B', boots: 'B2', sent: 'C', gauge: 'D' },
  },
  intel: { // 軍の情報センター
    names: ['入口', '分析室', '記録庫'], bg: '#141c16', fog: [5, 26], floor: '#1e2a20', wall: '#18221a', line: '#6aff8a',
    hemi: ['#d0ffd8', '#1e2a20', 2.2], dir: .8, unit: 'rack', parts: { color: '#9fffb0', vy: 0.002, n: 110 },
    props: [
      { s: [.7, .35, .5], p: [0.95, .18, 1.2], c: '#3a4a3a' }, { s: [.7, .06, .5], p: [0.95, .38, 1.2], c: '#6a7a5a' },
      { s: [.5, 1.3, .6], p: [1.75, .65, -12.5], c: '#1e2a20' }, { screen: [.02, .5, .55], p: [1.44, 1.25, -12.5], seed: 41 },
      { s: [.05, .6, .8], p: [1.86, 1.6, -15.2], c: '#c8c0a0' },
      { s: [3.0, 2.0, .1], p: [-0.6, 1.8, -31.45], c: '#0a120c' }, { screen: [2.8, 1.8, .02], p: [-0.6, 1.8, -31.38], seed: 43, face: 'z' },
      { s: [1.2, 1.2, .8], p: [1.3, .6, -30.4], c: '#2a342a' }, { s: [1.0, .04, .6], p: [1.3, 1.22, -30.4], c: '#c8c0a0', basic: 1 },
    ],
    glitch: 3,
    hot: { rack: 'A', blanket: 'A2', calc: 'B', roster: { view: 1, pos: [1.8, 1.6, -15.2], size: [.4, .9, 1.0], mark: [1.6, 2.2, -15.2] },
      radar: { view: 2, pos: [-0.6, 1.8, -31.3], size: [3, 2.2, .4], mark: [-0.6, 3.0, -31.2] }, raw: 'D' },
  },
  villa: { // 閣下の別邸
    names: ['玄関', '書斎', '庭に面した部屋'], bg: '#2e2620', fog: [5, 25], floor: '#4a3828', wall: '#3a2c22', line: '#c09060',
    hemi: ['#fff0d8', '#20160e', 1.5], dir: .9, unit: 'book', parts: { color: '#ffe8b0', vy: -0.0006, n: 70 },
    props: [
      { s: [.5, .9, .4], p: [0.95, .45, 1.2], c: '#5a4030' }, { s: [.35, .05, .25], p: [0.95, .92, 1.2], c: '#e8dcc0', basic: 1 },
      { s: [1.4, .75, .8], p: [1.5, .38, -12.8], c: '#6a4a30' }, { s: [.22, .02, .3], p: [1.6, .77, -12.6], c: '#f4ecd8', basic: 1 },
      { s: [.45, .5, .45], p: [-1.0, .25, -13.2], c: '#5a4030' }, { s: [.45, .5, .06], p: [-1.0, .75, -13.43], c: '#5a4030' },
      { s: [2.6, 1.8, .1], p: [-0.6, 1.7, -31.45], c: '#3a2c22' }, { s: [2.4, 1.6, .02], p: [-0.6, 1.7, -31.38], c: '#7ac06a', basic: 1 },
      { s: [.06, 1.6, .03], p: [-0.6, 1.7, -31.36], c: '#3a2c22' },
      { s: [.9, .7, .7], p: [1.3, .35, -30.5], c: '#5a4030' }, { s: [.5, .2, .4], p: [1.3, .8, -30.5], c: '#e8dcc0' },
    ],
    hot: { shelf: 'A', guestbook: 'A2', regret: { view: 1, pos: [1.5, .8, -12.6], size: [1.6, 1.2, 1.2], mark: [1.5, 1.75, -12.6] },
      chair: { view: 1, pos: [-1.0, .5, -13.3], size: [.7, 1.0, .7], mark: [-1.0, 1.3, -13.3] },
      window: { view: 2, pos: [-0.6, 1.7, -31.3], size: [2.6, 2.0, .4], mark: [-0.6, 2.85, -31.2] }, census: 'D' },
  },
  relay: { // 通信塔
    names: ['入口', '通信室', '保管庫'], bg: '#14141e', fog: [5, 27], floor: '#22222e', wall: '#1a1a26', line: '#c080ff',
    hemi: ['#e0d8ff', '#22222e', 2.2], dir: .8, unit: 'rack', parts: { color: '#d0b0ff', vy: 0.004, n: 130 },
    props: [
      { s: [.4, .22, .4], p: [0.95, .11, 1.2], c: '#8a8aa0' }, { s: [.12, .04, .12], p: [0.95, .24, 1.2], c: '#5aff8a', basic: 1 },
      { s: [.5, 1.3, .6], p: [1.75, .65, -12.5], c: '#22222e' }, { screen: [.02, .5, .55], p: [1.44, 1.25, -12.5], seed: 47 },
      { s: [.8, .6, .8], p: [1.6, .3, -15.2], c: '#2a2a3a' }, { s: [.02, .3, .5], p: [1.19, .45, -15.2], c: '#c8b8ff', basic: 1 },
      { s: [1.2, 1.0, 1.0], p: [-1.25, .5, -30.9], c: '#22222e' },
      { s: [1.2, 1.4, .9], p: [1.3, .7, -30.5], c: '#2a2a3a' }, { s: [.02, 1.0, .6], p: [.69, .8, -30.5], c: '#8a7ab8', basic: 1 },
      { s: [.06, 1.6, .06], p: [0.2, 2.2, -31.0], c: '#8a8aa0' }, { s: [.5, .06, .5], p: [0.2, 3.0, -31.0], c: '#8a8aa0' },
    ],
    noise: { p: [-1.25, 1.2, -30.38], ry: 0 }, glitch: 4,
    hot: { hqledger: 'A', robot: 'A2', console: 'B', tags: 'B2', redch: 'C', readout: 'D' },
  },
  corridor: {
    names: ['回廊', '受電室', '搬入口'], bg: '#121628', fog: [6, 28], floor: '#1e2438', wall: '#181c2e', line: '#5a6aff',
    hemi: ['#b8c8ff', '#0a0c14', 1.9], dir: .8, unit: 'pod', parts: { color: '#9fb0ff', vy: 0.005, n: 160 },
    props: [
      { s: [1.0, 2.4, 1.0], p: [1.75, 1.2, -12.5], c: '#1c2236' }, { screen: [.02, .9, .7], p: [1.24, 1.5, -12.5], seed: 19, core: 1 },
      { s: [1.2, 1.0, 1.0], p: [-1.25, .5, -30.9], c: '#1c2236' }, { screen: [.8, .5, .02], p: [-1.25, 1.2, -30.38], seed: 23, face: 'z' },
      { s: [.08, .9, .08], p: [0.95, .45, 1.2], c: '#4a5a7a' }, { s: [.4, .25, .04], p: [0.95, .95, 1.2], c: '#cfd8ff', basic: 1 },
      { s: [.8, .6, .8], p: [1.6, .3, -15.2], c: '#2a3046' }, { s: [.02, .3, .5], p: [1.19, .45, -15.2], c: '#8a92b8', basic: 1 },
    ],
    noise: { p: [1.3, .9, -30.6], ry: -Math.PI / 2.4, big: 1 }, glitch: 8,
    hot: { tenants: 'A', dcpower: 'B', lastlog: 'C', cargo: 'D', numtag: 'A2', scribble: 'B2' },
  },
};

function tex(cv) { const t = new CanvasTexture(cv); t.magFilter = NearestFilter; t.minFilter = NearestFilter; t.colorSpace = SRGBColorSpace; t.generateMipmaps = false; return t; }
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function screenTex(seed, star) {
  return tex(canvas(32, 24, (g, w, h) => {
    g.fillStyle = '#06121a'; g.fillRect(0, 0, w, h);
    if (star) { // 星図：線が一点に集まる
      g.fillStyle = '#7fe8ff';
      for (let i = 0; i < 14; i++) { const x = Math.floor(hash(i, seed) * w), y = Math.floor(hash(i + 7, seed) * h); for (let k = 0; k <= 10; k++) g.fillRect(Math.round(x + (16 - x) * k / 10), Math.round(y + (12 - y) * k / 10), 1, 1); }
      g.fillStyle = '#ffffff'; g.fillRect(15, 11, 3, 3); return;
    }
    for (let y = 2; y < h - 2; y += 3) { const len = 4 + Math.floor(hash(y, seed) * (w - 8)); g.fillStyle = hash(y, seed + 1) > .8 ? '#ff7a66' : '#5fd0e8'; g.fillRect(2, y, len, 1); }
  }));
}

export function buildScene(id, renderer, faceCanvas) {
  const sp = SCENES[id];
  const scene = new Scene();
  const fogCol = new Color(sp.bg);
  scene.background = fogCol.clone(); scene.fog = new Fog(fogCol, sp.fog[0], sp.fog[1]);
  const cam = new PerspectiveCamera(62, GLW / GLH, .1, 60);
  scene.add(new HemisphereLight(sp.hemi[0], sp.hemi[1], sp.hemi[2]));
  const sun = new DirectionalLight('#ffffff', sp.dir); sun.position.set(2, 6, 3); scene.add(sun);
  const lam = c => new MeshLambertMaterial({ color: c });
  const o3 = new Object3D();
  const setM = (im, i, x, y, z, sx = 1, sy = 1, sz = 1) => { o3.position.set(x, y, z); o3.scale.set(sx, sy, sz); o3.rotation.set(0, 0, 0); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); };

  const floor = new Mesh(new PlaneGeometry(9, 48), lam(sp.floor)); floor.rotation.x = -Math.PI / 2; floor.position.z = -12; scene.add(floor);
  const lines = new InstancedMesh(new PlaneGeometry(.12, 1.2), lam(sp.line), 13);
  { const o = new Object3D(); o.rotation.x = -Math.PI / 2; let k = 0; for (let z = 6; z > -31; z -= 3) { o.position.set(0, .01, z); o.updateMatrix(); lines.setMatrixAt(k++, o.matrix); } lines.count = k; }
  scene.add(lines);
  const wall = new Mesh(new BoxGeometry(9, 4.5, .2), lam(sp.wall)); wall.position.set(0, 2.2, -31.6); scene.add(wall);

  // 両側に並ぶもの
  const blinkers = [];
  const levels = [.25, 1.0, 1.75, 2.5];
  if (sp.unit === 'shelf' || sp.unit === 'book') {
    const board = new InstancedMesh(new BoxGeometry(1.05, .06, 1.96), lam(sp.unit === 'book' ? '#5a3e2a' : '#7a828a'), BAYS.length * levels.length * 2);
    const post = new InstancedMesh(new BoxGeometry(.07, 3.0, .07), lam(sp.unit === 'book' ? '#4a3222' : '#c26a32'), (BAYS.length + 1) * 4);
    const per = sp.unit === 'book' ? 7 : 2;
    const box = new InstancedMesh(new BoxGeometry(1, 1, 1), lam('#ffffff'), BAYS.length * levels.length * 2 * per);
    const cols = (sp.unit === 'book' ? ['#7a2e2a', '#2e4a6a', '#3e5a34', '#8a6a3a', '#5a3a5a', '#c8b48a'] : ['#b08a5a', '#9c7a4e', '#c9a46e', '#d9dee3', '#a9b4bd']).map(c => new Color(c));
    let bi = 0, pi = 0, xi = 0;
    for (const side of [-1, 1]) {
      const sx = side * 2.35;
      for (const z of BAYS) for (const y of levels) {
        setM(board, bi++, sx, y, z);
        for (let k = 0; k < per; k++) {
          if (sp.unit === 'book') {
            const h = .38 + hash(z * 7 + k, y * 13 + side) * .28, w = .2 + hash(z + k, y + side) * .08;
            setM(box, xi, sx + (hash(z, k) - .5) * .1, y + .03 + h / 2, z - .85 + k * .25, .7, h, w);
          } else {
            const h = .38 + hash(z * 7 + k, y * 13 + side) * .26, w = .7 + hash(z + k * 3, y + side * 5) * .25;
            setM(box, xi, sx + (hash(z, k + y) - .5) * .12, y + .03 + h / 2, z - .48 + k * .96, w, h, .82);
          }
          box.setColorAt(xi++, cols[Math.floor(hash(z * 3 + k, y * 5 + side * 11) * cols.length)]);
        }
      }
      for (let k = 0; k <= BAYS.length; k++) for (const dx of [-.5, .5]) setM(post, pi++, sx + dx, 1.5, 5 - k * 2);
    }
    scene.add(board, post, box);
  } else if (sp.unit === 'rack') {
    const rack = new InstancedMesh(new BoxGeometry(.95, 2.6, 1.9), lam('#4a5568'), BAYS.length * 2);
    const ledA = new InstancedMesh(new BoxGeometry(.03, .04, .12), new MeshBasicMaterial({ color: '#5aff8a' }), BAYS.length * 2 * 6);
    const ledB = new InstancedMesh(new BoxGeometry(.03, .04, .12), new MeshBasicMaterial({ color: '#5ab8ff' }), BAYS.length * 2 * 6);
    let r = 0, a = 0, b = 0;
    for (const side of [-1, 1]) for (const z of BAYS) {
      setM(rack, r++, side * 2.35, 1.3, z);
      for (let k = 0; k < 12; k++) {
        const x = side * (2.35 - .49), y = .4 + (k % 6) * .38, zz = z - .6 + Math.floor(k / 6) * 1.2;
        if (hash(z * 5 + k, side) > .5) setM(ledA, a++, x, y, zz); else setM(ledB, b++, x, y, zz);
      }
    }
    ledA.count = a; ledB.count = b;
    scene.add(rack, ledA, ledB); blinkers.push(ledA, ledB);
  } else if (sp.unit === 'cabinet') {
    const cab = new InstancedMesh(new BoxGeometry(.9, 1.4, 1.8), lam('#5e6a5e'), BAYS.length * 2);
    const drawer = new InstancedMesh(new BoxGeometry(.02, .04, 1.4), lam('#2e342e'), BAYS.length * 2 * 3);
    const binder = new InstancedMesh(new BoxGeometry(.6, 1, .12), lam('#ffffff'), BAYS.length * 2 * 4);
    const bcols = ['#c8b48a', '#8a2a20', '#2e4a6a', '#e8dcc0'].map(c => new Color(c));
    let c = 0, d = 0, e = 0;
    for (const side of [-1, 1]) for (const z of BAYS) {
      setM(cab, c++, side * 2.35, .7, z);
      for (let k = 0; k < 3; k++) setM(drawer, d++, side * (2.35 - .46), .3 + k * .42, z);
      for (let k = 0; k < 4; k++) { const h = .25 + hash(z + k, side) * .12; setM(binder, e, side * 2.35, 1.4 + h / 2, z - .5 + k * .32, 1, h, 1); binder.setColorAt(e++, bcols[(k + (z | 0)) & 3]); }
    }
    scene.add(cab, drawer, binder);
  } else if (sp.unit === 'pod') {
    const pod = new InstancedMesh(new BoxGeometry(.9, 2.3, .9), lam('#343e5c'), BAYS.length * 4);
    const face = new InstancedMesh(new PlaneGeometry(.5, .38), new MeshBasicMaterial({ map: tex(faceCanvas), transparent: true }), BAYS.length * 4);
    let p = 0, f = 0;
    for (const side of [-1, 1]) for (const z of BAYS) for (const dz of [-.5, .5]) {
      setM(pod, p++, side * 2.3, 1.15, z + dz);
      o3.position.set(side * (2.3 - .46), 1.5, z + dz); o3.scale.set(1, 1, 1); o3.rotation.set(0, -side * Math.PI / 2, 0); o3.updateMatrix(); face.setMatrixAt(f++, o3.matrix);
    }
    scene.add(pod, face);
  }

  // 場所ごとの小道具
  const blinkProps = [], stamps = [];
  for (const pr of sp.props) {
    if (pr.screen) {
      const m = new Mesh(new PlaneGeometry(pr.screen[0] > .1 ? pr.screen[0] : pr.screen[2], pr.screen[1]), new MeshBasicMaterial({ map: screenTex(pr.seed, pr.star), side: DoubleSide }));
      m.position.set(...pr.p);
      if (pr.face !== 'z') m.rotation.y = -Math.PI / 2;
      scene.add(m); continue;
    }
    const m = new Mesh(new BoxGeometry(...pr.s), pr.basic ? new MeshBasicMaterial({ color: pr.c }) : lam(pr.c));
    m.position.set(...pr.p); scene.add(m);
    if (pr.blink) blinkProps.push(m);
    if (pr.stamp) stamps.push({ m, y: pr.p[1] });
  }
  // 欠けた記録のノイズ
  let noise = null;
  if (sp.noise) {
    const ncv = canvas(16, 16, () => { });
    const ntx = tex(ncv);
    const nm = new Mesh(new PlaneGeometry(sp.noise.big ? 2.2 : 1.6, sp.noise.big ? 1.8 : 1.4), new MeshBasicMaterial({ map: ntx, transparent: true, opacity: .85, side: DoubleSide }));
    nm.position.set(...sp.noise.p); nm.rotation.y = sp.noise.ry; scene.add(nm);
    const img = ncv.getContext('2d').createImageData(16, 16);
    noise = { ncv, ntx, img, buf: new Uint32Array(img.data.buffer), f: -1 };
  }
  const glitchBoxes = [];
  for (let k = 0; k < (sp.glitch || 0); k++) {
    const g = new Mesh(new BoxGeometry(.8, .5, .8), new MeshBasicMaterial({ color: '#9b7ad8', wireframe: true }));
    g.position.set((k % 2 ? 1 : -1) * 2.35, levels[k % 4] + .3, -16 - k * 1.6); scene.add(g); glitchBoxes.push(g);
  }
  // 漂う粒
  const pts = [];
  for (let i = 0; i < sp.parts.n; i++) pts.push((Math.random() - .5) * 4, Math.random() * 3.2, 7 - Math.random() * 38);
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pts, 3));
  const parts = new Points(pg, new PointsMaterial({ color: sp.parts.color, size: 1.5, sizeAttenuation: false }));
  scene.add(parts);
  // ウォンバット（板）
  const wcv = canvas(40, 32, () => { });
  const wtx = tex(wcv);
  const wb = new Sprite(new SpriteMaterial({ map: wtx, fog: true })); wb.scale.set(.95, .76, 1); scene.add(wb);
  // 調べる所
  const mk = canvas(7, 7, g => { g.fillStyle = '#ffe14a'; for (let y = 0; y < 7; y++) { const w = 3 - Math.abs(3 - y); g.fillRect(3 - w, y, w * 2 + 1, 1); } });
  const mtx = tex(mk);
  const hot = [];
  for (const [hid, slot] of Object.entries(sp.hot)) {
    if (hid.startsWith('_')) continue;
    const S = typeof slot === 'string' ? SLOT[slot] : slot;
    const m = new Mesh(new BoxGeometry(...S.size), new MeshBasicMaterial());
    m.position.set(...S.pos); m.userData.id = hid; m.visible = false; scene.add(m); m.updateMatrixWorld();
    const s = new Sprite(new SpriteMaterial({ map: mtx, depthTest: false, transparent: true })); s.scale.set(.34, .34, 1); s.position.set(...S.mark); scene.add(s);
    hot.push({ id: hid, view: S.view, mesh: m, mark: s, by: S.mark[1] });
  }
  // 再構成の走査線
  const clip = new Plane(new Vector3(0, 0, 1), -9);
  const scanBar = new Mesh(new BoxGeometry(9, 4.6, .05), new MeshBasicMaterial({ color: '#7fe8ff', transparent: true, opacity: .45, blending: AdditiveBlending, depthWrite: false }));
  scanBar.position.set(0, 2.2, 9); scanBar.visible = false; scene.add(scanBar);

  const views = STD_VIEWS.map((v, i) => ({ ...v, name: sp.names[i] }));
  return {
    id, scene, cam, views, hot, wb, wtx, wcv, clip, scanBar, parts, fogCol,
    camS: { px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0 }, view: 0, moving: false, scanning: false, scanP: null, wkey: '', glitchUntil: 0,
    update(t, calm) {
      if (noise && this.view === 2) {
        const nf = Math.floor(t * 8);
        if (nf !== noise.f) { noise.f = nf; const b = noise.buf; for (let i = 0; i < b.length; i++) { const v = Math.random(); b[i] = v > .6 ? 0xffffa8c8 : v > .3 ? 0xff7a4a5a : 0; } noise.ncv.getContext('2d').putImageData(noise.img, 0, 0); noise.ntx.needsUpdate = true; }
      }
      const gl = t < this.glitchUntil;
      glitchBoxes.forEach((g, k) => { g.visible = gl || hash(k, Math.floor(t * 6)) > .35; });
      if (gl && !calm) scene.background.set(Math.floor(t * 20) % 2 ? '#2a1030' : this.fogCol);
      else if (gl) scene.background.set('#1a1028');
      else scene.background.copy(this.fogCol);
      blinkProps.forEach(m => { m.visible = Math.floor(t * 2) % 2 === 0; });
      if (blinkers.length) { const ph = Math.floor(t * 3) % 2; blinkers[0].visible = ph === 0 || hash(1, Math.floor(t * 3)) > .3; blinkers[1].visible = ph === 1 || hash(2, Math.floor(t * 3)) > .3; }
      stamps.forEach(s => { s.m.position.y = s.y + (Math.floor(t * 2.5) % 2 ? .08 : 0); });
      const p = parts.geometry.attributes.position, vy = sp.parts.vy;
      for (let i = 1; i < p.array.length; i += 3) { p.array[i] += vy; if (p.array[i] < 0) p.array[i] = 3.2; if (p.array[i] > 3.2) p.array[i] = 0; }
      p.needsUpdate = true;
    },
    dispose() {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const m = o.material; if (m.map) m.map.dispose(); m.dispose(); } });
    },
  };
}
