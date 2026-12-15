// ===== 描画・UI =====
(() => {
'use strict';
const T = window.THREE;
const { WORKS, workCost, workCheck, orderWork, CFG, TIER, PLUS, WEAPONS, ENEMIES, STAGES, UNLOCKS, checkUnlocks, buyLine, newState, step, buildCost, buildCheck, orderBuild, moveRobot, activeCount, goalText } = RD;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtT = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const lerpAngle = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

let S = null;
let mode = 'title';       // title | select | play | over
let paused = false, building = false, speed = 1;
let sel = null;           // 選択中のロボット
let uiBody = null, uiW = new Set(), uiAt = -1, uiTab = 'robot', uiWork = null;
let curStage = STAGES[0].id;
// ---------- 保存（アンロックと持ち込み） ----------
const SAVE_KEY = 'robodef_save_v1';
let SAVE = { unlocked: {}, swarmKills: 0, loadout: [] };
try { const v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (v && typeof v === 'object') SAVE = Object.assign(SAVE, v); } catch (_) {}
function saveNow() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (_) {} }
const isOpen = id => !!(SAVE.unlocked && SAVE.unlocked[id]);
const SET_KEY = 'robodef_settings';
let SET = { bgm: .7, se: .8, shake: true, nums: true };
try { const v = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); if (v && typeof v === 'object') SET = Object.assign(SET, v); } catch (_) {}
function saveSet() { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (_) {} }

// ---------- three.js ----------
const canvas = $('c');
function glFail() { // 3Dの画面が作れないとき（iPad・iPhone の Safari でタブが多いときなど）の案内
  var d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#0a1020;color:#fff;padding:24px;font:16px/1.7 sans-serif;text-align:center';
  d.innerHTML = '<div style="max-width:420px"><h2 style="margin:0 0 10px;font-size:20px">3Dの画面を作れませんでした</h2><p style="margin:0 0 16px">iPad や iPhone の Safari では、タブをたくさん開いていると作れないことがあります。ほかのタブを閉じてから、読みこみなおしてください。それでもだめなときは、Safari をいったん終わらせてから開きなおしてください。</p><button type="button" onclick="location.reload()" style="font-size:16px;padding:10px 22px;border-radius:12px;border:0;background:#2d7ff9;color:#fff">読みこみなおす</button></div>';
  document.body.appendChild(d);
}
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { glFail(); throw e; }
// ページをはなれるときは3Dの画面を返す（Safari で読みこみなおしをくり返すと、たまって作れなくなるのをふせぐ）。戻るボタンでもどったときは読みこみなおす
addEventListener('pagehide', () => { try { renderer.dispose(); renderer.forceContextLoss(); } catch (_) {} });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new T.Scene();
scene.background = new T.Color(0x050a1c);
const oCam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200);
const pCam = new T.PerspectiveCamera(70, 1, .1, 400); // 自操作（肩越し）用
let cam = oCam;
let pilot = null; // 自操作中のロボット
const TILT = .6; // 真上からの傾き（ラジアン）
let MAP, mapCX, mapCZ, mapW, mapD;
function setMapDims(st) { MAP = st.map; mapCX = (MAP.minX + MAP.maxX) / 2; mapCZ = (MAP.minZ + MAP.maxZ) / 2; mapW = MAP.maxX - MAP.minX; mapD = MAP.maxZ - MAP.minZ; }
setMapDims(STAGES[0]);

// カメラ：スワイプで移動、ピンチ・ホイールで拡大縮小。zoom=1 で地図全体が収まる
const camS = { x: mapCX, z: mapCZ, zoom: 1, s0: 1 };
let ZOOM_MAX = 3, ZOOM_START = 1;
function viewArea() {
  const W = innerWidth, H = innerHeight, top = $('hud').offsetHeight, bot = $('bottom').offsetHeight;
  return { W, H, top, avail: Math.max(120, H - top - bot) };
}
function fit() {
  const va = viewArea(); camS.vt = va.top; camS.va = va.avail;
  const { W, H, avail } = va;
  renderer.setSize(W, H, false);
  camS.s0 = Math.max((mapW + 1.2) / W, (mapD * Math.cos(TILT) + 2.4) / avail);
  applyCam();
  pCam.aspect = W / H; pCam.fov = pilotFov(W / H); pCam.updateProjectionMatrix();
  const r = $('roster'); if (r) r.style.top = ($('hud').offsetHeight + 4) + 'px';
  const pt = $('pTop'); if (pt) pt.style.top = ($('hud').offsetHeight + 4) + 'px';
  const ph = $('pHint'); if (ph) ph.style.top = ($('hud').offsetHeight + 36) + 'px';
}
function applyCam() {
  const { W, H } = viewArea(), top = camS.vt, avail = camS.va;
  camS.zoom = Math.max(1, Math.min(ZOOM_MAX, camS.zoom));
  const s = camS.s0 / camS.zoom;
  // 地図の外に出すぎないように中心を制限
  const slack = 170 * s / Math.cos(TILT); // 下の欄（選択中の欄など）に隠れた所も、引き上げて触れるように
  const mx = Math.max(0, mapW / 2 + 1 - W / 2 * s) + 40 * s, mz = Math.max(0, mapD / 2 + 1.5 - avail / 2 * s / Math.cos(TILT)) + slack;
  camS.x = Math.max(mapCX - mx, Math.min(mapCX + mx, camS.x));
  camS.z = Math.max(mapCZ - mz, Math.min(mapCZ + mz, camS.z));
  const yc = top + avail / 2;
  oCam.left = -W / 2 * s; oCam.right = W / 2 * s; oCam.top = yc * s; oCam.bottom = -(H - yc) * s;
  oCam.position.set(camS.x, Math.cos(TILT) * 60, camS.z + Math.sin(TILT) * 60);
  oCam.lookAt(camS.x, 0, camS.z);
  oCam.updateProjectionMatrix();
}
function panBy(dx, dy) { const s = camS.s0 / camS.zoom; camS.x -= dx * s; camS.z -= dy * s / Math.cos(TILT); applyCam(); }
function zoomAt(z, px, py) {
  const a = toWorld(px, py); camS.zoom = z; applyCam();
  const b = toWorld(px, py); if (a && b) { camS.x += a.x - b.x; camS.z += a.z - b.z; applyCam(); }
}
function resetView() { const b = S ? S.st.base : { x: mapCX, z: mapCZ }; camS.x = ZOOM_START > 1 ? b.x : mapCX; camS.z = ZOOM_START > 1 ? b.z : mapCZ; camS.zoom = ZOOM_START; applyCam(); }
// ⤢：広いステージでは「全体表示」と「拠点まわり」を切り替える
function toggleView() { if (ZOOM_START > 1 && camS.zoom > 1.05) { camS.x = mapCX; camS.z = mapCZ; camS.zoom = 1; applyCam(); } else resetView(); }
addEventListener('resize', fit);
// 画面上部の表示が2行に折り返したとき：地図の表示範囲と、その下に置く部品（ロボット一覧など）を置き直す。通知などは CSS の --hudx で下げる
(() => {
  const hud = document.getElementById('hud'), first = hud.querySelector('.stats .st'), base = hud.querySelector('.stbase');
  const upd = () => { const x = first && base && base.offsetTop > first.offsetTop + 4 ? base.offsetTop + base.offsetHeight - first.offsetTop - first.offsetHeight : 0; document.documentElement.style.setProperty('--hudx', x + 'px'); fit(); };
  try { new ResizeObserver(upd).observe(hud); } catch (_) { addEventListener('resize', upd); }
  upd();
})();

const hemi = new T.HemisphereLight(0xb0dcff, 0x2a1838, 1.45); scene.add(hemi);
const FOG_P = new T.Fog(0x050a1c, 22, 75); const FOG_M = new T.Fog(0x050a1c, 40, 115); // 自操作：遠くを暗くして奥行きを出す（見通しの悪さも表す）
const sun = new T.DirectionalLight(0xfff0dc, 1.7); sun.position.set(6, 14, 9); scene.add(sun);

// 共有ジオメトリ・マテリアル
const G = {
  box: new T.BoxGeometry(1, 1, 1),
  cyl: new T.CylinderGeometry(.5, .5, 1, 10),
  sph: new T.SphereGeometry(.5, 12, 8),
  oct: new T.OctahedronGeometry(.55),
  ico: new T.IcosahedronGeometry(.55),
  cone: new T.ConeGeometry(.5, 1, 10),
  plane: new T.PlaneGeometry(1, 1),
  disc: new T.CircleGeometry(.6, 20),
  ring: new T.RingGeometry(.8, .95, 28),
  shot: new T.SphereGeometry(.16, 8, 6),
};
const lam = (c, e = 0) => new T.MeshLambertMaterial({ color: c, emissive: e });
const M = {
  robo: lam(0x2f7dff, 0x0a2250), roboDark: lam(0x1b3c7a, 0x061633), head: lam(0x9fe8ff, 0x1a4a6a),
  blaster: lam(0x65f6ff, 0x1a6a80), spread: lam(0x4dabff, 0x123a6a), bomb: lam(0xffa94d, 0x6a3008), missile: lam(0xd8e6ff, 0x2a3a5a),
  laser: lam(0xe8fbff, 0x4aa0c0), heavy: lam(0x8aa0c0, 0x1a2a3a), homing: lam(0xb8f2ff, 0x2a5a6a), breaker: lam(0xffb36b, 0x6a3a10),
  beam: new T.MeshBasicMaterial({ color: 0x9df8ff, transparent: true, opacity: .75, depthWrite: false }),
  shotH: new T.MeshBasicMaterial({ color: 0xc9b8ff }), enemyK: lam(0xff2d2d, 0x7a0a0a),
  enemySw: lam(0xff5c8a, 0x5a0f2a), enemyF: lam(0xff8a9a, 0x5a1a24), wing: lam(0x8a1d3a, 0x2a0610), enemyC: lam(0xa83a4a, 0x3a0a14), enemyAr: lam(0xc8643a, 0x3a1a08), enemyEn: lam(0xffc04d, 0x5a3a08),
  opRing: new T.MeshBasicMaterial({ color: 0x9fb6d6, side: T.DoubleSide, transparent: true, opacity: .5 }), opProg: new T.MeshBasicMaterial({ color: 0x65f6ff, side: T.DoubleSide, transparent: true, opacity: .35 }),
  flagN: lam(0x9fb6d6, 0x1a2a3a), flagP: lam(0x65f6ff, 0x1a6a80), flagE: lam(0xff4d6d, 0x5a0f1e),
  opProgE: new T.MeshBasicMaterial({ color: 0xff4d6d, side: T.DoubleSide, transparent: true, opacity: .3 }),
  enemyN: lam(0xff4d6d, 0x4a0f1e), enemyS: lam(0xff7a3d, 0x4a1a08), enemyDark: lam(0x5a1424, 0x200008),
  enemyD: lam(0xff2d55, 0x5a0f1c), enemyA: lam(0xe0a070, 0x3f2a1c), enemySh: lam(0xff6ad5, 0x4a1740), shieldPlate: lam(0xffc2ef, 0x6a2a5a),
  enemySp: lam(0xff7a5c, 0x4a1a10), enemyH: lam(0xff6aa8, 0x4a1430), healRing: new T.MeshBasicMaterial({ color: 0x7dffa8, transparent: true, opacity: .5, side: T.DoubleSide }),
  enemyM: lam(0xff3b5c, 0x3a0a14), mineSpike: lam(0xffa94d, 0x5a2a08),
  boss: lam(0xd8283f, 0x4a0a14), bossDark: lam(0x6a1020, 0x200006), bossHead: lam(0xff9a9a, 0x5a1a1a),
  ebase: lam(0x8a1d3a, 0x2a0610), ebaseTop: lam(0xff4d6d, 0x5a0f1e),
  white: new T.MeshBasicMaterial({ color: 0xffffff }),
  // インフィニット（INFINITE SHOT 3D II の自機の色）。同梱の three.js に Phong はないので Lambert で代用
  infBody: new T.MeshLambertMaterial({ color: 0x2fb5c9, emissive: new T.Color(0xb9f8ff).multiplyScalar(.25), flatShading: true }),
  infWing: new T.MeshLambertMaterial({ color: 0x1b6e8c, emissive: new T.Color(0x65f6ff).multiplyScalar(.25), flatShading: true, side: T.DoubleSide }),
  infEdge: new T.LineBasicMaterial({ color: 0x9ff6ff }), infFlame: new T.MeshBasicMaterial({ color: 0x7ff8ff, transparent: true, opacity: .9 }),
  abyss: lam(0xb05cff, 0x5a1a8a), abyssFill: lam(0x2a0a3f, 0x14051f), abyssRed: lam(0xff3b8a, 0x7a0a3a), abyssFillRed: lam(0x3f0a1f, 0x1f0510), // 赤：8-4の最終形態
  omega: lam(0x5a1a8a, 0x2a0a40), omegaHead: lam(0xd28cff, 0x5a2a8a), omegaDark: lam(0x1a0828, 0x0a0214), visorO: new T.MeshBasicMaterial({ color: 0xff3bd0 }),
  mimic: lam(0xc8324a, 0x3a0a14), mimicHead: lam(0xff9aa8, 0x4a1a20),
  wraith: new T.MeshBasicMaterial({ color: 0xb06cff, transparent: true, opacity: .75 }), warper: lam(0x9a5cff, 0x3a1a6a), aegis: lam(0x7a4cff, 0x2a1060),
  auraRing: new T.MeshBasicMaterial({ color: 0xb06cff, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false }),
  convoy: lam(0xe8f4ff, 0x2a3a5a), convoyCab: lam(0x2f7dff, 0x0a2250), route: new T.MeshBasicMaterial({ color: 0x65f6ff, transparent: true, opacity: .28, depthWrite: false }),
  novaCore: new T.MeshBasicMaterial({ color: 0xfff1b0 }), novaRing: new T.MeshBasicMaterial({ color: 0xffa94d }),
  visor: new T.MeshBasicMaterial({ color: 0xaefcff }), visorE: new T.MeshBasicMaterial({ color: 0xffe14d }),
  shadow: new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35, depthWrite: false }),
  selRing: new T.MeshBasicMaterial({ color: 0x65f6ff, side: T.DoubleSide, transparent: true, opacity: .9 }),
  barBg: new T.MeshBasicMaterial({ color: 0x0a0f1e, depthTest: false }),
  barBlue: new T.MeshBasicMaterial({ color: 0x65f6ff, depthTest: false }),
  barRed: new T.MeshBasicMaterial({ color: 0xff4d6d, depthTest: false }),
  barGold: new T.MeshBasicMaterial({ color: 0xffd166, depthTest: false }),
  shotP: new T.MeshBasicMaterial({ color: 0x9df8ff }),
  shotM: new T.MeshBasicMaterial({ color: 0xffd166 }),
  shotE: new T.MeshBasicMaterial({ color: 0xff6a3d }),
  shotA: new T.MeshBasicMaterial({ color: 0xc77dff }), // OMEGA ABYSS の弾幕
  line: new T.LineBasicMaterial({ color: 0x65f6ff, transparent: true, opacity: .45 }),
  bubble: new T.MeshBasicMaterial({ color: 0x65f6ff, transparent: true, opacity: .18, depthWrite: false }),
  rangeRing: new T.MeshBasicMaterial({ color: 0x65f6ff, transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false }),
  aimLine: new T.LineBasicMaterial({ color: 0xff2d55 }),
};

// ---------- 地形（ステージごとに作り直す） ----------
let mapGroup = null, chev = null, chevPaths = [];
const CHEV_GAP = 2.4, chevD = new T.Object3D();
M.chev = new T.MeshBasicMaterial({ color: 0xff5a7a, transparent: true, opacity: .55, depthWrite: false });
// 床パネルの模様（canvas で描いて繰り返す）
function techTex(base, line, dot, rep) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = line; x.lineWidth = 3; x.strokeRect(0, 0, 128, 128);
  x.lineWidth = 1; x.globalAlpha = .45; x.beginPath(); x.moveTo(64, 8); x.lineTo(64, 120); x.moveTo(8, 64); x.lineTo(120, 64); x.stroke(); x.globalAlpha = 1;
  x.fillStyle = dot; for (const [px, py] of [[0, 0], [128, 0], [0, 128], [128, 128]]) x.fillRect(px - 4, py - 4, 8, 8);
  const t = new T.CanvasTexture(c); t.colorSpace = 'srgb'; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t;
}
// 経路の矢印を流す（敵の進む向きが分かるように）
function updChev(now) {
  if (!chev) return;
  let k = 0; const off = (now / 1000 * 1.3) % CHEV_GAP;
  for (const P of chevPaths) {
    let si = 0, acc = 0;
    for (let d = off; d < P.len - .3 && k < chev.instanceMatrix.count; d += CHEV_GAP) {
      while (si < P.segs.length - 1 && d > acc + P.segs[si].len) { acc += P.segs[si].len; si++; }
      const s = P.segs[si], t = d - acc;
      chevD.position.set(s.ax + s.ux * t, .07, s.az + s.uz * t); chevD.rotation.set(Math.PI / 2, Math.atan2(s.ux, s.uz), 0, 'YXZ'); chevD.scale.set(.6, .55, .05); chevD.updateMatrix();
      chev.setMatrixAt(k++, chevD.matrix);
    }
  }
  chev.count = k; chev.instanceMatrix.needsUpdate = true;
}
function buildMap(st, paths) {
  if (mapGroup) scene.remove(mapGroup);
  const g = mapGroup = new T.Group(); scene.add(g);
  // 地面：4マスごとの床パネル（戦場）と、その外の暗い地面
  const OUT = 40;
  const ground = new T.Mesh(new T.PlaneGeometry(mapW + OUT * 2, mapD + OUT * 2), new T.MeshLambertMaterial({ map: techTex('#071026', '#0f2246', '#16305a', [(mapW + OUT * 2) / 4, (mapD + OUT * 2) / 4]) }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(mapCX, 0, mapCZ); g.add(ground);
  const field = new T.Mesh(new T.PlaneGeometry(mapW, mapD), new T.MeshLambertMaterial({ map: techTex('#0e2044', '#21477c', '#3a7cc0', [mapW / 4, mapD / 4]) }));
  field.rotation.x = -Math.PI / 2; field.position.set(mapCX, .005, mapCZ); g.add(field);
  const edge = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(mapW, mapD)), new T.LineBasicMaterial({ color: 0x3f8ad0 }));
  edge.rotation.x = -Math.PI / 2; edge.position.set(mapCX, .02, mapCZ); g.add(edge);
  // 戦場の外：崩れた建物（見た目だけ。当たり判定はない）
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ruinM = [lam(0x142a52, 0x050c1c), lam(0x1b3664, 0x060f22), lam(0x0f2040, 0x040a18)];
  for (let i = 0; i < 70; i++) {
    const side = i % 4, t = rnd(), d = 2 + rnd() * 18;
    const x = side < 2 ? MAP.minX + t * mapW : (side === 2 ? MAP.minX - d : MAP.maxX + d), z = side < 2 ? (side === 0 ? MAP.minZ - d : MAP.maxZ + d) : MAP.minZ + t * mapD;
    const h = side === 1 ? .3 + rnd() * .8 : .6 + rnd() * rnd() * 7, w = 1.2 + rnd() * 3, b = new T.Mesh(G.box, ruinM[i % 3]); // 手前側（カメラ側）は低くして戦場を隠さない
    b.scale.set(w, h, 1.2 + rnd() * 3); b.position.set(x, h / 2, z); b.rotation.y = rnd() * .6 - .3; g.add(b);
  }
  // 敵の経路：路面・両側の赤い縁・拠点へ向かって流れる矢印
  const road = lam(0x35122a, 0x14040c), rim = new T.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: .45 });
  chevPaths = [];
  let nChev = 0;
  for (const P of paths) {
    let len = 0;
    for (const s of P.segs) {
      const cx = (s.ax + s.bx) / 2, cz = (s.az + s.bz) / 2, ang = Math.atan2(s.ux, s.uz);
      const r = new T.Mesh(G.box, road); r.scale.set(1.8, .04, s.len + 1.8); r.position.set(cx, .02, cz); r.rotation.y = ang; g.add(r);
      for (const k of [-1, 1]) { const m = new T.Mesh(G.box, rim); m.scale.set(.07, .05, s.len + 1.8); m.position.set(cx + s.uz * .92 * k, .03, cz - s.ux * .92 * k); m.rotation.y = ang; g.add(m); }
      len += s.len;
    }
    chevPaths.push({ segs: P.segs, len }); nChev += Math.floor(len / CHEV_GAP) + 2;
  }
  chev = new T.InstancedMesh(G.cone, M.chev, Math.max(1, nChev)); chev.frustumCulled = false; chev.count = 0; g.add(chev);
  // 敵の出現ゲート（敵拠点がある経路には置かない）
  M.gates = [];
  st.paths.forEach((p, i) => {
    if ((st.ebases || []).some(b => b.path === i)) return;
    const gate = new T.Mesh(new T.TorusGeometry(1.1, .14, 8, 28), new T.MeshBasicMaterial({ color: 0xff4d6d }));
    gate.position.set(p[0][0], 1.1, p[0][1]); gate.userData.pi = i; g.add(gate); M.gates.push(gate);
  });
  if (st.convoy) { // 補給車の道（点線）と目的地
    const P = st.convoy.path;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = .5; t < len; t += 1.2) { const m = new T.Mesh(G.box, M.route); m.scale.set(.35, .03, .6); m.position.set(a[0] + (b[0] - a[0]) * t / len, .05, a[1] + (b[1] - a[1]) * t / len); m.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); g.add(m); } }
    const e = P[P.length - 1], ring = new T.Mesh(new T.RingGeometry(1.6, 1.9, 40), M.flagP); ring.rotation.x = -Math.PI / 2; ring.position.set(e[0], .05, e[1]); g.add(ring);
    const pole = new T.Mesh(G.cyl, M.flagP); pole.scale.set(.1, 2.6, .1); pole.position.set(e[0], 1.3, e[1]); g.add(pole);
  }
  // 拠点
  const base = new T.Group();
  const b1 = new T.Mesh(new T.CylinderGeometry(1.5, 1.8, .8, 6), M.robo); b1.position.y = .4;
  const b2 = new T.Mesh(new T.CylinderGeometry(.9, 1.1, .7, 6), M.head); b2.position.y = 1.1;
  const b3 = new T.Mesh(new T.TorusGeometry(1.25, .07, 6, 30), new T.MeshBasicMaterial({ color: 0x65f6ff })); b3.rotation.x = Math.PI / 2; b3.position.y = 1.5;
  const glow = new T.Mesh(new T.CircleGeometry(3.6, 40), new T.MeshBasicMaterial({ color: 0x65f6ff, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = .04; M.baseGlow = glow;
  base.add(b1, b2, b3, glow); base.position.set(st.base.x, 0, st.base.z); g.add(base); M.baseRing = b3;
  const gun = new T.Group(); gun.position.y = 1.55; gun.visible = false; base.add(gun);
  const gb = new T.Mesh(G.box, M.roboDark); gb.scale.set(.7, .35, .7); gun.add(gb);
  M.baseBarrels = [-1, 1].map(k => { const b = new T.Mesh(G.cyl, M.blaster); b.scale.set(.12, .9, .12); b.rotation.x = Math.PI / 2; b.position.set(k * .16, .1, .45); b.visible = false; gun.add(b); return b; });
  M.baseGun = gun;
  const dome = new T.Mesh(new T.SphereGeometry(2.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0x65f6ff, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }));
  dome.visible = false; base.add(dome); M.baseDome = dome;
  // 前線拠点
  M.outposts = (st.outposts || []).map(o => {
    const og = new T.Group(); og.position.set(o[0], 0, o[1]);
    const ring = new T.Mesh(new T.RingGeometry(CFG.outpostR - .15, CFG.outpostR, 40), M.opRing); ring.rotation.x = -Math.PI / 2; ring.position.y = .04;
    const prog = new T.Mesh(new T.CircleGeometry(CFG.outpostR, 40), M.opProg); prog.rotation.x = -Math.PI / 2; prog.position.y = .03; prog.scale.setScalar(.001);
    const pole = new T.Mesh(G.cyl, M.flagN); pole.scale.set(.08, 2.2, .08); pole.position.y = 1.1;
    const flag = new T.Mesh(G.box, M.flagN); flag.scale.set(.7, .4, .05); flag.position.set(.35, 1.95, 0);
    og.add(ring, prog, pole, flag); g.add(og);
    return { prog, flag, pole };
  });
}

// ---------- ユニットの見た目 ----------
function shadowDisc(r) { const d = new T.Mesh(G.disc, M.shadow); d.rotation.x = -Math.PI / 2; d.position.y = .02; d.scale.setScalar(r); return d; }
// ロボット（味方）と模倣機（敵ボス）は同じ組み立て方。色だけ違う
function mechMesh(weaponIds, sc, mats) {
  const g = new T.Group(), inner = new T.Group();
  g.add(shadowDisc(sc));
  const body = new T.Mesh(G.box, mats.body); body.scale.set(.9, .55, .75); body.position.y = .62;
  const head = new T.Mesh(G.box, mats.head); head.scale.set(.42, .26, .36); head.position.set(0, 1.02, .06);
  const legL = new T.Mesh(G.box, mats.dark); legL.scale.set(.24, .38, .3); legL.position.set(-.26, .2, 0);
  const legR = legL.clone(); legR.position.x = .26;
  const visor = new T.Mesh(G.box, mats.visor || M.visor); visor.scale.set(.34, .07, .04); visor.position.set(0, 1.05, .25);
  inner.add(body, head, legL, legR, visor);
  const slots = [[.6, .7, .12], [-.6, .7, .12], [0, .98, -.42], [0, 1.3, .05]];
  weaponIds.forEach((id0, i) => {
    const id = id0 === 'missile' || id0 === 'nova' ? id0 : (WEAPONS[id0] && WEAPONS[id0].base) || id0;
    const [x, y, z] = slots[i % slots.length], p = new T.Group(); p.position.set(x, y, z);
    if (id === 'blaster') { const b = new T.Mesh(G.cyl, M.blaster); b.scale.set(.16, .75, .16); b.rotation.x = Math.PI / 2; b.position.z = .3; p.add(b); }
    else if (id === 'spread') { for (let k = -1; k <= 1; k++) { const b = new T.Mesh(G.cyl, M.spread); b.scale.set(.1, .5, .1); b.rotation.x = Math.PI / 2; b.rotation.y = k * .35; b.position.set(k * .1, 0, .22); p.add(b); } const blk = new T.Mesh(G.box, M.spread); blk.scale.set(.32, .22, .3); p.add(blk); }
    else if (id === 'missile') { const pod = new T.Mesh(G.box, M.missile); pod.scale.set(.42, .26, .42); p.add(pod); for (const k of [-1, 1]) { const m = new T.Mesh(G.cyl, M.bomb); m.scale.set(.09, .3, .09); m.rotation.x = Math.PI / 2.6; m.position.set(k * .1, .12, .1); p.add(m); } }
    else if (id === 'nova') { const c = new T.Mesh(G.ico, M.novaCore); c.scale.setScalar(.75); c.position.set(0, .15, -.1); p.add(c); const r = new T.Mesh(new T.TorusGeometry(.45, .05, 6, 20), M.novaRing); r.rotation.x = Math.PI / 2; r.position.y = .15; p.add(r); }
    else if (id === 'bomb') { const b = new T.Mesh(G.sph, M.bomb); b.scale.setScalar(.42); p.add(b); }
    else if (id === 'laser') { const b = new T.Mesh(G.cyl, M.laser); b.scale.set(.1, .95, .1); b.rotation.x = Math.PI / 2; b.position.z = .35; p.add(b); const t = new T.Mesh(G.sph, M.blaster); t.scale.setScalar(.16); t.position.z = .82; p.add(t); }
    else if (id === 'heavy') { const b = new T.Mesh(G.cyl, M.heavy); b.scale.set(.28, .6, .28); b.rotation.x = Math.PI / 2; b.position.z = .25; p.add(b); }
    else if (id === 'homing') { const blk = new T.Mesh(G.box, M.homing); blk.scale.set(.36, .24, .3); p.add(blk); for (const k of [-1, 1]) { const m = new T.Mesh(G.sph, M.homing); m.scale.setScalar(.14); m.position.set(k * .1, .14, .08); p.add(m); } }
    else if (id === 'breaker') { const blk = new T.Mesh(G.box, M.breaker); blk.scale.set(.5, .2, .35); blk.position.z = .2; p.add(blk); }
    inner.add(p);
  });
  inner.scale.setScalar(sc);
  g.add(inner);
  return { g, inner, body };
}
// インフィニット：INFINITE SHOT 3D II の自機（戦闘機）の形。宙に浮き、武器は翼の下の小さな筒で表す（色だけで武器の種類を見分ける）
const INF_GEO = (() => {
  // INFINITE SHOT 3D II と同じ頂点。向こうは機首が -z、こちらは +z が前なので z を反転し、面の向きも裏返す
  const flip = (a) => a.map((v, i) => i % 3 === 2 ? -v : v);
  const body = new T.BufferGeometry(); body.setAttribute('position', new T.Float32BufferAttribute(flip([0, 0, -2, .55, 0, .6, -.55, 0, .6, 0, .45, .3, 0, -.25, .5]), 3));
  body.setIndex([0, 1, 3, 0, 3, 2, 0, 4, 1, 0, 2, 4, 1, 2, 3, 1, 4, 2]); body.computeVertexNormals();
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute(flip([0, 0, -.6, 1.9, -.15, .75, 0, 0, .7, 0, 0, -.6, 0, 0, .7, -1.9, -.15, .75]), 3)); wing.computeVertexNormals();
  return { body, wing, bodyE: new T.EdgesGeometry(body), wingE: new T.EdgesGeometry(wing) };
})();
const POD_MAT = { blaster: 'blaster', spread: 'spread', missile: 'missile', laser: 'laser', heavy: 'heavy', homing: 'homing', breaker: 'breaker', bomb: 'bomb', nova: 'novaCore' };
function fighterMesh(weaponIds, sc) {
  const g = new T.Group(), inner = new T.Group(), craft = new T.Group();
  g.add(shadowDisc(sc * 1.1));
  const body = new T.Mesh(INF_GEO.body, M.infBody); body.add(new T.LineSegments(INF_GEO.bodyE, M.infEdge));
  const wing = new T.Mesh(INF_GEO.wing, M.infWing); wing.add(new T.LineSegments(INF_GEO.wingE, M.infEdge));
  const flame = new T.Mesh(G.sph, M.infFlame); flame.scale.set(.32, .22, .6); flame.position.z = -.9;
  craft.add(body, wing, flame);
  weaponIds.slice(0, 4).forEach((id0, i) => {
    const id = id0 === 'missile' || id0 === 'nova' ? id0 : (WEAPONS[id0] && WEAPONS[id0].base) || id0;
    const pod = new T.Mesh(G.cyl, M[POD_MAT[id]] || M.blaster); pod.scale.set(.13, .7, .13); pod.rotation.x = Math.PI / 2;
    pod.position.set((i % 2 ? -1 : 1) * (.55 + Math.floor(i / 2) * .45), -.2, .05); craft.add(pod);
  });
  craft.position.y = .95; craft.scale.setScalar(.62);
  inner.add(craft); inner.scale.setScalar(sc); g.add(inner);
  return { g, inner, body, flame };
}
function roboMesh(r) {
  const sc = TIER[r.body.tier].scale * 1.45, isF = r.body.id === 'infinite';
  const { g, inner, body, flame } = isF ? fighterMesh(r.weapons.map(w => w.id), sc) : mechMesh(r.weapons.map(w => w.id), sc, { body: M.robo, head: M.head, dark: M.roboDark });
  const ring = new T.Mesh(G.ring, M.selRing); ring.rotation.x = -Math.PI / 2; ring.position.y = .05; ring.scale.setScalar(sc * 1.05); ring.visible = false;
  const R = Math.max(...r.weapons.map(w => (w.def.range || w.def.trigger || 1) * r.rangeMul));
  const range = new T.Mesh(new T.RingGeometry(R - .08, R, 56), M.rangeRing); range.rotation.x = -Math.PI / 2; range.position.y = .04; range.visible = false; g.add(range);
  g.add(ring);
  const beams = r.weapons.map(w => { if (w.def.type !== 'beam') return null; return Array.from({ length: w.def.beams || 1 }, () => { const b = new T.Mesh(G.box, M.beam); b.visible = false; return b; }); });
  let bubble = null;
  if (r.maxShield) { bubble = new T.Mesh(G.sph, M.bubble); bubble.scale.setScalar(2.1 * sc); bubble.position.y = .7 * sc; g.add(bubble); }
  return { obj: g, inner, body, ring, range, bubble, flame, bar: makeBar(1.2 * sc, M.barBlue), barY: 1.55 * sc, line: makeLine(M.line), baseMat: isF ? M.infBody : M.robo, beams };
}
function enemyMesh(e) {
  // OMEGA ABYSS：INFINITE SHOT 3D II と同じ、紫のトゲ24本の星。宙に浮いてゆっくり回る
  if (e.def.abyss) {
    const g = new T.Group(), inner = new T.Group(), y = 3;
    g.add(shadowDisc(e.r * 1.6));
    const core = new T.Mesh(G.sph, M.abyssFill); core.scale.setScalar(2.4); core.position.y = y; inner.add(core);
    const glow = new T.Mesh(G.ico, M.abyss); glow.scale.setScalar(1.3); glow.position.y = y; inner.add(glow);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, tilt = (i % 3 - 1) * .5, sp = new T.Mesh(G.cone, M.abyss);
      sp.scale.set(.35, 2.2, .35); const dir = new T.Vector3(Math.cos(a) * Math.cos(tilt), Math.sin(tilt), Math.sin(a) * Math.cos(tilt));
      sp.position.set(dir.x * 1.9, y + dir.y * 1.9, dir.z * 1.9); sp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); inner.add(sp);
    }
    const halo = new T.Mesh(new T.TorusGeometry(3.4, .1, 8, 48), M.visorO); halo.rotation.x = Math.PI / 2; halo.position.y = y; g.add(halo);
    g.add(inner);
    return { obj: g, inner, body: core, bar: makeBar(4.5, M.barGold), barY: y + 3.6, baseMat: M.abyssFill, spin: true, always: true };
  }
  if (e.def.weapons) {
    const fin = e.def.final, sc = e.def.mscale || 2.2, big = !!e.def.boss;
    const mats = fin ? { body: M.omega, head: M.omegaHead, dark: M.omegaDark, visor: M.visorO } : big ? { body: M.boss, head: M.bossHead, dark: M.bossDark, visor: M.visorE } : { body: M.mimic, head: M.mimicHead, dark: M.bossDark, visor: M.visorE };
    const { g, inner, body } = mechMesh(e.def.weapons, sc, mats);
    if (fin) { const halo = new T.Mesh(new T.TorusGeometry(2.6, .12, 8, 40), M.visorO); halo.rotation.x = Math.PI / 2; halo.position.y = 3.6; g.add(halo); }
    return { obj: g, inner, body, bar: makeBar(big ? sc * 1.3 : 1.3, big ? M.barGold : M.barRed), barY: sc * 1.25, baseMat: mats.body, face: true, always: big };
  }
  const g = new T.Group(), inner = new T.Group();
  g.add(shadowDisc(e.r * 1.7));
  let body, face = false, spin = false, extra = {};
  const add = (geo, mat, sx, sy, sz, x, y, z, rx) => { const m = new T.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); if (rx) m.rotation.x = rx; inner.add(m); return m; };
  switch (e.type) {
    case 'shooter':
      body = add(G.box, M.enemyS, .9, .5, .9, 0, .5, 0); add(G.cyl, M.enemyDark, .16, .8, .16, 0, .6, .5, Math.PI / 2); add(G.oct, M.enemyS, .6, .6, .6, 0, .95, 0);
      face = true; break;
    case 'dasher':
      body = add(G.cone, M.enemyD, .7, 1.2, .7, 0, .5, 0, Math.PI / 2); face = true;
      extra.aim = makeLine(M.aimLine); break;
    case 'armor':
      body = add(G.box, M.enemyA, 1.2, .8, 1.2, 0, .55, 0); add(G.box, M.enemyDark, 1.35, .25, 1.35, 0, .3, 0); add(G.box, M.enemyA, .6, .35, .6, 0, 1.1, 0);
      face = true; break;
    case 'shield':
      body = add(G.oct, M.enemySh, 1, 1.1, 1, 0, .62, 0); add(G.box, M.shieldPlate, 1.3, .9, .12, 0, .6, .62);
      face = true; break;
    case 'splitter':
      body = add(G.ico, M.enemySp, 1.15, 1.15, 1.15, 0, .7, 0); spin = true; break;
    case 'mini':
      body = add(G.oct, M.enemySp, .65, .7, .65, 0, .4, 0); spin = true; break;
    case 'healer':
      body = add(G.sph, M.enemyH, .8, .6, .8, 0, 1, 0);
      { const r = new T.Mesh(G.ring, M.healRing); r.rotation.x = -Math.PI / 2; r.position.y = .05; r.scale.setScalar(ENEMIES.healer.heal.range / .9); g.add(r); }
      spin = true; break;
    case 'flyer':
      body = add(G.oct, M.enemyF, .9, .4, 1.1, 0, 2.2, 0); add(G.box, M.wing, 1.9, .06, .45, 0, 2.2, -.1); face = true; break;
    case 'carrier':
      body = add(G.box, M.enemyC, 1.6, .7, 2.6, 0, .55, 0); add(G.box, M.enemyDark, 1, .45, 1.2, 0, 1.1, -.4); add(G.box, M.enemyC, .3, .3, .6, .6, 1.05, .7); face = true; break;
    case 'artillery':
      body = add(G.box, M.enemyAr, 1.1, .55, 1.2, 0, .45, 0);
      { const b = add(G.cyl, M.enemyDark, .2, 1.5, .2, 0, 1.1, .45); b.rotation.x = Math.PI / 2 - .6; } face = true; break;
    case 'engineer':
      body = add(G.box, M.enemyEn, .7, .5, .7, 0, .45, 0); add(G.cyl, M.enemyDark, .06, .8, .06, .2, 1, 0); add(G.sph, M.enemyEn, .2, .2, .2, .2, 1.45, 0); face = true; break;
    case 'kamikaze':
      body = add(G.cone, M.enemyK, .55, .9, .55, 0, .45, 0, Math.PI / 2); face = true; break;
    case 'mine':
      body = add(G.ico, M.enemyM, .85, .85, .85, 0, .55, 0);
      for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) { const s = add(G.cone, M.mineSpike, .18, .35, .18, x * .5, .55 + y * .5, z * .5); s.lookAt(x * 9, .55 + y * 9, z * 9); s.rotateX(Math.PI / 2); }
      spin = true; break;
    case 'wraith':
      body = add(G.oct, M.wraith, .8, 1.3, .8, 0, .8, 0); spin = true; break;
    case 'warper':
      body = add(G.cone, M.warper, .8, 1.1, .8, 0, .6, 0); { const t = new T.Mesh(new T.TorusGeometry(.6, .06, 6, 20), M.visorO); t.rotation.x = Math.PI / 2; t.position.y = .3; inner.add(t); } spin = true; break;
    case 'aegis':
      body = add(G.sph, M.aegis, 1.1, 1, 1.1, 0, .7, 0); add(G.ico, M.omegaHead, .5, .5, .5, 0, 1.4, 0);
      { const r = new T.Mesh(G.disc, M.auraRing); r.rotation.x = -Math.PI / 2; r.position.y = .05; r.scale.setScalar(ENEMIES.aegis.aura.range / .6); g.add(r); } spin = true; break;
    default:
      body = add(G.oct, M.enemyN, 1, 1.15, 1, 0, .62, 0); spin = true;
  }
  inner.scale.setScalar(1.2);
  g.add(inner);
  return { obj: g, inner, body, bar: makeBar(1, M.barRed), barY: 1.7, baseMat: body.material, face, spin, ...extra };
}
function ebaseMesh(b) {
  const g = new T.Group(), inner = new T.Group();
  g.add(shadowDisc(2.4));
  const b1 = new T.Mesh(new T.CylinderGeometry(1.4, 1.8, 1.2, 5), M.ebase); b1.position.y = .6;
  const b2 = new T.Mesh(G.oct, M.ebaseTop); b2.scale.set(1.6, 2.2, 1.6); b2.position.y = 1.9;
  inner.add(b1, b2);
  if (b.turret) { const t = new T.Mesh(G.cyl, M.enemyDark); t.scale.set(.25, 1.6, .25); t.rotation.x = Math.PI / 2; t.position.set(0, 1.4, .9); inner.add(t); }
  g.add(inner);
  return { obj: g, inner, body: b2, bar: makeBar(2.6, M.barRed), barY: 3.6, baseMat: M.ebaseTop, face: !!b.turret, always: true };
}
function makeBar(w, fgMat) {
  const g = new T.Group();
  const bg = new T.Mesh(G.plane, M.barBg); bg.scale.set(w + .08, .2, 1);
  const fg = new T.Mesh(G.plane, fgMat); fg.scale.set(w, .13, 1); fg.position.z = .001;
  bg.renderOrder = 10; fg.renderOrder = 11; g.add(bg, fg); g.userData = { fg, w };
  return g;
}
function setBar(bar, x, y, z, k) {
  const { fg, w } = bar.userData; k = Math.max(0, Math.min(1, k));
  fg.scale.x = Math.max(.0001, w * k); fg.position.x = -w * (1 - k) / 2;
  bar.position.set(x, y, z); bar.quaternion.copy(cam.quaternion);
}
function makeLine(mat) {
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const l = new T.Line(geo, mat); l.frustumCulled = false; l.visible = false; return l;
}
function setLine(l, x1, z1, x2, z2) { const p = l.geometry.attributes.position; p.setXYZ(0, x1, .08, z1); p.setXYZ(1, x2, .08, z2); p.needsUpdate = true; l.visible = true; }

// 群体と弾は数が多いので、まとめて1回で描く
const dummy = new T.Object3D();
function makeInst(geo, mat, max) { const m = new T.InstancedMesh(geo, mat, max); m.count = 0; m.frustumCulled = false; scene.add(m); return m; }
const SWARM_LOOK = {
  swarm: { mat: M.enemySw, y: .45, s: [.62, .7, .62] },
  swarmFast: { mat: lam(0xffd166, 0x5a4008), y: .38, s: [.48, .5, .62] },
  swarmHeavy: { mat: lam(0xa0283c, 0x2a0610), y: .55, s: [.85, .9, .85] },
  swarmBomb: { mat: lam(0xffa94d, 0x6a3008), y: .42, s: [.55, .55, .55] },
  swarmFly: { mat: lam(0xff8ad8, 0x4a1440), y: 2, s: [.6, .3, .7] },
};
const swarmInst = {}; for (const k in SWARM_LOOK) swarmInst[k] = makeInst(G.oct, SWARM_LOOK[k].mat, 2500);
const shotInst = { p: makeInst(G.shot, M.shotP, 2000), m: makeInst(G.shot, M.shotM, 400), h: makeInst(G.shot, M.shotH, 600), e: makeInst(G.shot, M.shotE, 1000), a: makeInst(G.shot, M.shotA, 1600) };
const views = new Map();
const marker = new T.Mesh(G.ring, new T.MeshBasicMaterial({ color: 0x65f6ff, side: T.DoubleSide, transparent: true }));
marker.rotation.x = -Math.PI / 2; marker.position.y = .06; marker.visible = false; scene.add(marker);
let markerT = 0;

function dropView(v) { scene.remove(v.obj); if (v.bar) scene.remove(v.bar); if (v.line) scene.remove(v.line); if (v.aim) scene.remove(v.aim); if (v.beams) for (const b of v.beams) if (b) for (const m of b) scene.remove(m); }
function clearViews() { for (const v of views.values()) dropView(v); views.clear(); if (M.convoyObj) { scene.remove(M.convoyObj, M.convoyBar); M.convoyObj = null; } }
function sync(dt) {
  const seen = new Set(), k = 1 - Math.exp(-14 * dt);
  for (const r of S.robots) {
    let v = views.get(r.id);
    if (!v) { v = roboMesh(r); scene.add(v.obj, v.bar, v.line); for (const b of v.beams) if (b) for (const m of b) scene.add(m); views.set(r.id, v); v.obj.position.set(r.x, 0, r.z); v.obj.rotation.y = r.face; }
    r.weapons.forEach((w, i) => { const bs = v.beams[i]; if (!bs) return;
      bs.forEach((b, k) => { const e = w.beam && w.beam[k]; if (!e) { b.visible = false; return; }
        const dx = e.x2 - r.x, dz = e.z2 - r.z, len = Math.hypot(dx, dz); b.visible = true;
        b.position.set(r.x + dx / 2, .75, r.z + dz / 2); b.rotation.set(0, Math.atan2(dx, dz), 0); b.scale.set(.14 + Math.random() * .06, .12, len); }); });
    seen.add(r.id);
    v.obj.position.set(r.x, 0, r.z);
    v.obj.rotation.y = lerpAngle(v.obj.rotation.y, r.face, k);
    if (pendingDrop.has(r.id)) { pendingDrop.delete(r.id); v.dropT = .45; }
    if (v.dropT > 0) v.dropT -= dt;
    v.inner.position.y = (v.dropT > 0 ? (v.dropT / .45) ** 2 * 7 : 0) + (v.flame ? Math.sin(performance.now() / 300) * .08 : r.moving ? Math.abs(Math.sin(performance.now() / 90)) * .06 : 0); // 戦闘機はゆっくり上下に揺れる
    if (v.flame) v.flame.scale.z = (r.moving ? .9 : .5) * (.8 + Math.random() * .4);
    v.body.material = r.flash > 0 ? M.white : v.baseMat;
    v.ring.visible = sel === r; v.range.visible = sel === r || pilot === r; v.range.scale.setScalar(pilot === r ? CFG.pilot.range : 1);
    if (v.bubble) { v.bubble.visible = r.shield > 0; v.bubble.scale.setScalar(2.1 * TIER[r.body.tier].scale * 1.45 * (.85 + .15 * r.shield / r.maxShield)); }
    setBar(v.bar, r.x, v.barY, r.z, r.hp / r.maxHp); if (pilot === r) v.bar.visible = false;
    if (r.moving) setLine(v.line, r.x, r.z, r.tx, r.tz); else v.line.visible = false;
  }
  if (S.convoy) {
    const C = S.convoy;
    if (!M.convoyObj) {
      const g = new T.Group(), b = new T.Mesh(G.box, M.convoy); b.scale.set(1.1, .8, 2); b.position.y = .6; const c = new T.Mesh(G.box, M.convoyCab); c.scale.set(1, .7, .7); c.position.set(0, .7, 1.25);
      g.add(shadowDisc(1.3), b, c); for (const [x, z] of [[-.55, -.6], [.55, -.6], [-.55, .9], [.55, .9]]) { const w = new T.Mesh(G.cyl, M.roboDark); w.scale.set(.4, .2, .4); w.rotation.z = Math.PI / 2; w.position.set(x, .2, z); g.add(w); }
      scene.add(g); M.convoyObj = g; M.convoyBody = b; M.convoyBar = makeBar(1.6, M.barBlue); scene.add(M.convoyBar);
    }
    M.convoyObj.position.set(C.x, 0, C.z); M.convoyObj.rotation.y = lerpAngle(M.convoyObj.rotation.y, C.face, k);
    M.convoyBody.material = S.t - (C.hitT || -9) < .1 ? M.white : M.convoy;
    setBar(M.convoyBar, C.x, 1.9, C.z, C.hp / C.maxHp);
  }
  const ni = {}; for (const k in swarmInst) ni[k] = 0; const spin = performance.now() / 500;
  const D = S.st.dark, lights = D ? S.robots.map(r => [r.x, r.z, D]).concat([[S.home.x, S.home.z, D + 3]], S.outposts.filter(o => o.owner === 'p').map(o => [o.x, o.z, D * .8]), S.convoy ? [[S.convoy.x, S.convoy.z, D * .7]] : []) : null;
  for (const e of S.enemies.concat(S.ebases)) {
    if (e.dead) continue;
    e.lit = !D || e.ebase || (e.def && e.def.boss) || lights.some(l => (l[0] - e.x) ** 2 + (l[1] - e.z) ** 2 < l[2] * l[2]);
    if (!e.lit) { const v0 = views.get(e.id); if (v0) { v0.obj.visible = false; v0.bar.visible = false; seen.add(e.id); } continue; }
    if (e.def && e.def.inst) { // 群体：まとめ描画
      const key = swarmInst[e.type] ? e.type : 'swarm', L = SWARM_LOOK[key], im = swarmInst[key];
      if (ni[key] < 2500) { dummy.position.set(e.x, L.y, e.z); dummy.rotation.set(0, spin + e.id, 0); dummy.scale.set(L.s[0], L.s[1], L.s[2]); dummy.updateMatrix(); im.setMatrixAt(ni[key]++, dummy.matrix); }
      continue;
    }
    let v = views.get(e.id);
    if (!v) { v = e.ebase ? ebaseMesh(e) : enemyMesh(e); scene.add(v.obj, v.bar); if (v.aim) scene.add(v.aim); views.set(e.id, v); v.obj.position.set(e.x, 0, e.z); v.obj.rotation.y = e.face || 0; }
    seen.add(e.id); v.obj.visible = !e.phased || Math.sin(performance.now() / 45) > .3;
    v.obj.position.x += (e.x - v.obj.position.x) * k; v.obj.position.z += (e.z - v.obj.position.z) * k;
    if (v.face) v.obj.rotation.y = lerpAngle(v.obj.rotation.y, e.face || 0, k);
    if (v.spin) v.inner.rotation.y += dt * (e.ph >= 3 ? 4 : 2);
    if (e.def && e.def.abyss && e.ph >= 3 && !v.fin) { v.fin = 1; v.inner.traverse(m => { if (m.material === M.abyss) m.material = M.abyssRed; }); v.baseMat = M.abyssFillRed; v.obj.scale.setScalar(1.4); } // 最終形態：赤く、大きく
    if (v.aim) { if (e.state === 'aim') setLine(v.aim, e.x, e.z, e.x + e.dvx * e.def.dash.len, e.z + e.dvz * e.def.dash.len); else v.aim.visible = false; }
    v.body.material = e.flash > 0 ? M.white : v.baseMat;
    v.bar.visible = v.always || e.hp < e.maxHp;
    if (v.bar.visible) setBar(v.bar, v.obj.position.x, v.barY, v.obj.position.z, e.hp / e.maxHp);
  }
  for (const k in swarmInst) { swarmInst[k].count = ni[k]; swarmInst[k].instanceMatrix.needsUpdate = true; }
  const sc = { p: 0, m: 0, h: 0, e: 0, a: 0 };
  for (const s of S.shots) {
    const key = s.dan ? 'a' : s.team === 'e' ? 'e' : s.blast ? 'm' : s.homing ? 'h' : 'p', im = shotInst[key];
    if (sc[key] >= im.instanceMatrix.count) continue;
    dummy.position.set(s.x, .6, s.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s.dan ? s.r * 5.5 : s.shell ? 1.9 : s.blast ? 1.7 : s.size ? s.size / .16 : 1); dummy.updateMatrix();
    im.setMatrixAt(sc[key]++, dummy.matrix);
  }
  for (const key in shotInst) { shotInst[key].count = sc[key]; shotInst[key].instanceMatrix.needsUpdate = true; }
  // 前線拠点
  (M.outposts || []).forEach((v, i) => { const o = S.outposts[i]; if (!o) return; v.prog.scale.setScalar(Math.max(.001, Math.abs(o.prog))); v.prog.material = o.prog < 0 ? M.opProgE : M.opProg; v.flag.material = o.owner === 'p' ? M.flagP : o.owner === 'e' ? M.flagE : M.flagN; v.pole.material = v.flag.material; });
  for (const [id, v] of views) if (!seen.has(id)) { dropView(v); views.delete(id); }
}

// ---------- 画面端の敵方向表示：画面外にいる、拠点に迫る敵の方向と数 ----------
const edgeEls = [], pv = new T.Vector3();
function updEdges() {
  const box = $('edges'); let used = 0;
  if (S && mode === 'play' && !pilot) {
    const W = innerWidth, H = innerHeight, top = $('hud').offsetHeight + 8, bot = H - $('bottom').offsetHeight - 8, l = 10, r = W - 10;
    const cx = W / 2, cy = (top + bot) / 2, buckets = new Map();
    for (const e of S.enemies) {
      if (e.lit === false) continue;
      const dh = Math.hypot(e.x - S.home.x, e.z - S.home.z), boss = e.def.boss, art = e.def.artillery && e.firing;
      if (!boss && !art && !e.def.fly && dh > 16 && !e.atBase) continue; // 拠点に迫っていない敵は出さない
      pv.set(e.x, .5, e.z).project(cam);
      const px = (pv.x + 1) / 2 * W, py = (1 - pv.y) / 2 * H;
      if (px > l && px < r && py > top && py < bot) continue;
      const a = Math.atan2(py - cy, px - cx), k = Math.round(a / (Math.PI / 12));
      const b = buckets.get(k) || { a, n: 0, boss: false, art: false }; b.n++; b.boss = b.boss || boss; b.art = b.art || art; buckets.set(k, b);
    }
    for (const b of buckets.values()) {
      const ux = Math.cos(b.a), uy = Math.sin(b.a), hw = (r - l) / 2 - 14, hh = (bot - top) / 2 - 14;
      const t = Math.min(Math.abs(hw / (ux || 1e-6)), Math.abs(hh / (uy || 1e-6)));
      let el = edgeEls[used]; if (!el) { el = document.createElement('div'); el.className = 'edge'; el.innerHTML = '<i></i><b></b>'; box.appendChild(el); edgeEls.push(el); }
      el.style.display = ''; el.style.transform = 'translate(' + (cx + ux * t) + 'px,' + (cy + uy * t) + 'px) translate(-50%,-50%)';
      el.firstChild.style.transform = 'rotate(' + b.a + 'rad)';
      el.lastChild.textContent = b.boss ? 'BOSS' : b.art ? '砲' : b.n;
      el.className = 'edge' + (b.boss ? ' boss' : b.art ? ' art' : '');
      used++;
    }
  }
  for (let i = used; i < edgeEls.length; i++) edgeEls[i].style.display = 'none';
}

// ---------- ロボット番号（地図上に表示） ----------
const tags = new Map(), tagV = new T.Vector3();
function updTags() {
  const box = $('tags'), alive = new Set();
  if (S && mode !== 'title' && mode !== 'select') for (const r of S.robots) {
    alive.add(r.id);
    let el = tags.get(r.id);
    if (!el) { el = document.createElement('div'); el.className = 'tag'; el.textContent = r.slot; box.appendChild(el); tags.set(r.id, el); }
    const v = views.get(r.id); const y = v ? v.barY + .55 : 2.2;
    tagV.set(r.x, y, r.z).project(cam);
    el.style.transform = 'translate(' + ((tagV.x + 1) / 2 * innerWidth) + 'px,' + ((1 - tagV.y) / 2 * innerHeight) + 'px) translate(-50%,-50%)';
    el.style.display = tagV.z > 1 || r === pilot ? 'none' : ''; // 自操作中：カメラの後ろと自機は出さない
    el.classList.toggle('on', sel === r); el.classList.toggle('hurt', r.hp < r.maxHp * .3);
  }
  for (const [id, el] of tags) if (!alive.has(id)) { el.remove(); tags.delete(id); }
  // 前線拠点の名前
  if (S && mode !== 'title' && mode !== 'select') S.outposts.forEach(o => {
    alive.add(o.id); let el = tags.get(o.id);
    if (!el) { el = document.createElement('div'); el.className = 'tag op'; el.textContent = o.label; box.appendChild(el); tags.set(o.id, el); }
    tagV.set(o.x, 2.9, o.z).project(cam);
    el.style.transform = 'translate(' + ((tagV.x + 1) / 2 * innerWidth) + 'px,' + ((1 - tagV.y) / 2 * innerHeight) + 'px) translate(-50%,-50%)';
    el.style.display = tagV.z > 1 ? 'none' : '';
    el.classList.toggle('mine', o.owner === 'p'); el.classList.toggle('en', o.owner === 'e');
  });
  for (const [id, el] of tags) if (!alive.has(id)) { el.remove(); tags.delete(id); }
}

// ---------- 音（WebAudio で合成。音声ファイルは使わない） ----------
const AU = (() => {
  let ctx = null, master = null, sfx = null, bgmG = null, noiseBuf = null, muted = false, seq = null; const vol = { bgm: SET.bgm, se: SET.se };
  try { muted = localStorage.getItem('robodef_mute') === '1'; } catch (_) {}
  const last = {};
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : .7; master.connect(ctx.destination);
      sfx = ctx.createGain(); sfx.gain.value = .55 * vol.se; sfx.connect(master);
      bgmG = ctx.createGain(); bgmG.gain.value = .16 * vol.bgm; bgmG.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (_) { ctx = null; }
  }
  // 同じ音が短い間に重なりすぎないようにする
  const ok = (key, gap) => { if (!ctx || muted) return false; const t = ctx.currentTime; if (last[key] !== undefined && t - last[key] < gap) return false; last[key] = t; return true; };
  function tone(o) {
    const t = ctx.currentTime + (o.at || 0), osc = ctx.createOscillator(), g = ctx.createGain(), d = o.d || .1;
    osc.type = o.type || 'square'; osc.frequency.setValueAtTime(o.f || 440, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    g.gain.setValueAtTime(o.v || .2, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    osc.connect(g); g.connect(o.dest || sfx); osc.start(t); osc.stop(t + d + .02);
  }
  function noise(o) {
    const t = ctx.currentTime + (o.at || 0), src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), d = o.d || .3;
    src.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp || 1200, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + d);
    g.gain.setValueAtTime(o.v || .3, t); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    src.connect(f); f.connect(g); g.connect(o.dest || sfx); src.start(t, Math.random() * .5); src.stop(t + d + .02);
  }
  const notes = (arr, step, o) => arr.forEach((f, i) => tone(Object.assign({ f, at: i * step }, o)));
  const S = {
    shot(k) {
      if (k === 'm') { if (ok('shotm', .12)) { noise({ d: .25, v: .12, lp: 2500, lp2: 400 }); tone({ f: 220, f2: 90, d: .25, type: 'sawtooth', v: .05 }); } }
      else if (k === 'h') { if (ok('shoth', .1)) { tone({ f: 160, f2: 50, d: .22, type: 'square', v: .14 }); noise({ d: .12, v: .15, lp: 3000 }); } }
      else if (k === 's') { if (ok('shots', .07)) noise({ d: .08, v: .1, lp: 5000, lp2: 1200 }); }
      else if (ok('shotb', .05)) tone({ f: 1100, f2: 520, d: .05, type: 'square', v: .035 });
    },
    blast(big) { if (!ok(big ? 'blastB' : 'blast', big ? .1 : .06)) return; noise({ d: big ? .7 : .35, v: big ? .5 : .28, lp: big ? 900 : 1600, lp2: 120 }); tone({ f: big ? 80 : 110, f2: 35, d: big ? .6 : .3, type: 'sine', v: big ? .5 : .3 }); },
    kill(small) { if (!ok(small ? 'killS' : 'kill', small ? .035 : .05)) return; tone({ f: small ? 1600 + Math.random() * 400 : 900, f2: small ? 900 : 300, d: small ? .04 : .08, type: 'triangle', v: small ? .035 : .07 }); },
    built() { if (ok('built', .3)) notes([523, 659, 784, 1047], .06, { d: .12, type: 'triangle', v: .09 }); },
    lost() { if (ok('lost', .3)) { tone({ f: 600, f2: 120, d: .45, type: 'sawtooth', v: .1 }); noise({ d: .4, v: .2, lp: 1200, lp2: 200 }); } },
    alarm() { if (ok('alarm', 1.4)) { tone({ f: 880, d: .14, type: 'square', v: .07 }); tone({ f: 660, d: .14, type: 'square', v: .07, at: .16 }); } },
    boss() { if (ok('boss', 2)) for (let i = 0; i < 3; i++) tone({ f: 330, f2: 660, d: .45, type: 'sawtooth', v: .1, at: i * .5 }); },
    capture() { if (ok('cap', .5)) notes([392, 523, 659], .08, { d: .15, type: 'square', v: .06 }); },
    combo(n) { if (ok('combo', .25)) tone({ f: 400 + Math.min(n, 60) * 18, d: .12, type: 'triangle', v: .08 }); },
    ui() { if (ok('ui', .04)) tone({ f: 1400, d: .03, type: 'square', v: .03 }); },
    win() { if (ok('win', 1)) notes([523, 659, 784, 1047, 784, 1047], .12, { d: .22, type: 'square', v: .08 }); },
    lose() { if (ok('lose', 1)) notes([440, 392, 330, 262], .2, { d: .35, type: 'sawtooth', v: .08 }); },
  };
  // BGM：ベース・アルペジオ・ハイハットの簡単な繰り返し。激しさ（intense）でテンポと音を変える
  function bgmStart(intense) {
    if (!ctx) return; bgmStop();
    const bpm = intense ? 150 : 128, sp = 60 / bpm / 2;
    const root = intense ? 45 : 43, prog = [0, 0, 3, 5, 0, 0, 7, 5], arp = [0, 7, 12, 15, 12, 7];
    let step = 0, next = ctx.currentTime + .1;
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    seq = setInterval(() => {
      if (!ctx || muted) { next = ctx ? ctx.currentTime + .1 : 0; return; }
      while (next < ctx.currentTime + .25) {
        const bar = Math.floor(step / 8) % prog.length, at = next - ctx.currentTime, r = root + prog[bar];
        if (step % 2 === 0) tone({ f: mtof(r), d: sp * 1.6, type: 'sawtooth', v: .5, at, dest: bgmG });
        tone({ f: mtof(r + 24 + arp[step % arp.length]), d: sp * .8, type: 'triangle', v: .18, at, dest: bgmG });
        if (step % 2 === 1) noise({ d: .04, v: .25, lp: 9000, at, dest: bgmG });
        if (intense && step % 4 === 0) tone({ f: 60, f2: 40, d: .12, type: 'sine', v: .9, at, dest: bgmG });
        next += sp; step++;
      }
    }, 60);
  }
  function bgmStop() { if (seq) clearInterval(seq); seq = null; }
  function setMute(m) { muted = m; try { localStorage.setItem('robodef_mute', m ? '1' : '0'); } catch (_) {} if (master) master.gain.value = m ? 0 : .7; }
  function setVol(b, e) { vol.bgm = b; vol.se = e; if (sfx) sfx.gain.value = .55 * e; if (bgmG) bgmG.gain.value = .16 * b; }
  return { init, S, bgmStart, bgmStop, setMute, setVol, get muted() { return muted; } };
})();

// ---------- 粒子（破片・発砲光）：まとめて1回で描く ----------
const PMAX = 2200, parts = [], pCol = new T.Color();
const partMesh = new T.InstancedMesh(G.box, new T.MeshBasicMaterial({ color: 0xffffff }), PMAX);
partMesh.count = 0; partMesh.frustumCulled = false; partMesh.setColorAt(0, pCol); scene.add(partMesh);
function burst(x, z, color, n, spd, size, life, y = .6, up = 1) {
  for (let i = 0; i < n && parts.length < PMAX; i++) {
    const a = Math.random() * Math.PI * 2, v = spd * (.4 + Math.random() * .8);
    parts.push({ x, y, z, vx: Math.sin(a) * v, vy: (1 + Math.random() * 2) * up, vz: Math.cos(a) * v, life: life * (.6 + Math.random() * .6), max: life, size: size * (.6 + Math.random() * .7), color, g: up ? 9 : 0 });
  }
}
function flash(x, z, color, size, life, y = .7) { if (parts.length < PMAX) parts.push({ x, y, z, vx: 0, vy: 0, vz: 0, life, max: life, size, color, g: 0, flash: true }); }
function updParts(dt) {
  let n = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt;
    const k = p.life / p.max, s = p.flash ? p.size * (.4 + k) : p.size * (.3 + .7 * k);
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.life * 7, p.life * 5, 0); dummy.scale.setScalar(s); dummy.updateMatrix();
    partMesh.setMatrixAt(n, dummy.matrix); partMesh.setColorAt(n, pCol.setHex(p.color)); n++;
  }
  partMesh.count = n; partMesh.instanceMatrix.needsUpdate = true; if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
}

// ---------- 画面の揺れ・告知バナー・連続撃破 ----------
let shakeT = 0, shakeMag = 0;
function shake(mag, t) { if (!SET.shake) return; if (mag >= shakeMag || shakeT <= 0) { shakeMag = mag; shakeT = t; } }
function banner(main, sub, kind, dur = 2.2) {
  const b = $('banner'); b.className = 'banner ' + (kind || ''); b.innerHTML = '<b>' + esc(main) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
  void b.offsetWidth; b.classList.add('show'); clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('show'), dur * 1000);
}
const combo = { times: [], n: 0, t: 0, best: 0 };
function comboKill(gt) {
  combo.times.push(gt); while (combo.times.length && gt - combo.times[0] > 1.2) combo.times.shift();
  const n = combo.times.length;
  if (n >= 8) {
    combo.n = Math.max(n, combo.n); combo.t = 1.2; combo.best = Math.max(combo.best, n);
    const el = $('combo'); el.innerHTML = '<b>×' + combo.n + '</b><span>' + (combo.n >= 30 ? '一騎当千！' : combo.n >= 15 ? '一網打尽！' : '連続撃破') + '</span>';
    el.classList.add('show'); el.classList.toggle('big', combo.n >= 15); AU.S.combo(n);
  }
}
function updCombo(dt) { if (combo.t > 0) { combo.t -= dt; if (combo.t <= 0) { combo.n = 0; $('combo').classList.remove('show'); } } }

// ---------- エフェクト ----------
const fxs = []; let lastFlash = 0;
function fxMesh(geo, color, x, z, y, from, to, dur, flat) {
  const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false });
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; m.scale.setScalar(from);
  scene.add(m); fxs.push({ m, from, to, dur, t: 0 });
}
function fxColumn(x, z, color) {
  const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity: .7, depthWrite: false });
  const m = new T.Mesh(G.cyl, mat); m.position.set(x, 7, z); m.scale.set(1.2, 14, 1.2); scene.add(m); fxs.push({ m, from: 1.2, to: 0, dur: .45, t: 0, col: true });
}
const pendingDrop = new Set();
const FIRE_COL = { b: 0x9df8ff, s: 0x7fd0ff, m: 0xffd166, h: 0xffffff };
const KILL_COL = { swarm: 0xff5c8a, swarmFast: 0xffd166, swarmHeavy: 0xa0283c, swarmBomb: 0xffa94d, swarmFly: 0xff8ad8 };
function addFx(f) {
  switch (f.type) {
    case 'fire': flash(f.x + Math.sin(f.a) * .9, f.z + Math.cos(f.a) * .9, FIRE_COL[f.kind], f.kind === 'h' ? .7 : .42, .07); AU.S.shot(f.kind); return;
    case 'chain': { const l = makeLine(new T.LineBasicMaterial({ color: 0x9df8ff })); setLine(l, f.x, f.z, f.x2, f.z2); l.position.y = .5; scene.add(l); setTimeout(() => { scene.remove(l); l.geometry.dispose(); l.material.dispose(); }, 120); return; }
    case 'splash': burst(f.x, f.z, 0xffa94d, 4, 4, .14, .3, .5, .6); return;
    case 'kill':
      comboKill(S.t);
      if (f.small) { burst(f.x, f.z, KILL_COL[f.kind] || 0xff5c8a, 3, 3, .14, .45); AU.S.kill(true); return; }
      burst(f.x, f.z, 0xff4d6d, f.big ? 40 : 8, f.big ? 8 : 4, f.big ? .35 : .18, f.big ? 1.2 : .6);
      fxMesh(G.ring, 0xff6a7a, f.x, f.z, .1, .3, f.big ? 5 : 1.4, f.big ? .8 : .35, true); floatText(f.x, f.z, '+' + f.pts); AU.S.kill(false);
      if (f.jackpot) floatText(f.x, f.z + .8, 'JACKPOT');
      if (f.big) { fxMesh(G.sph, 0xff4d6d, f.x, f.z, 1, .5, 6, .7); shake(.6, .6); AU.S.blast(true); banner(ENEMIES[f.kind] ? ENEMIES[f.kind].name + ' 撃破' : '撃破', '+' + f.pts, 'good', 1.8); }
      return;
    case 'blast': { const e = f.team === 'e'; fxMesh(G.sph, e ? 0xff4d6d : 0xffa94d, f.x, f.z, .4, .3, f.rad * 2, .4); fxMesh(G.ring, e ? 0xff2d55 : 0xffd166, f.x, f.z, .08, .3, f.rad * 1.05, .45, true); burst(f.x, f.z, e ? 0xff4d6d : 0xffa94d, 10, 6, .2, .5); AU.S.blast(false); shake(.12, .15); return; }
    case 'boom': fxMesh(G.sph, 0xffa94d, f.x, f.z, .5, .4, f.rad * 2, .5); fxMesh(G.ring, 0xffd166, f.x, f.z, .1, .5, f.rad * 1.1, .6, true); burst(f.x, f.z, 0xffd166, 22, 9, .25, .8); AU.S.blast(true); shake(.35, .35); return;
    case 'robodie': fxMesh(G.sph, 0x65f6ff, f.x, f.z, .6, .4, 2.2, .45); fxMesh(G.ring, 0x4dabff, f.x, f.z, .1, .4, 2, .5, true); burst(f.x, f.z, 0x4dabff, 16, 6, .22, .9); AU.S.lost(); shake(.2, .25); return;
    case 'rebuild': fxMesh(G.ring, 0xff4d6d, f.x, f.z, .1, 4, .5, .8, true); return;
    case 'block': fxMesh(G.ring, 0xffc2ef, f.x, f.z, .6, .1, .6, .2, true); return;
    case 'ebase': fxMesh(G.sph, 0xff4d6d, f.x, f.z, 1, .5, 6, .7); fxMesh(G.ring, 0xffd166, f.x, f.z, .1, 1, 5, .8, true); burst(f.x, f.z, 0xff4d6d, 40, 10, .35, 1.3); floatText(f.x, f.z, '+' + f.pts); AU.S.blast(true); shake(.6, .5); return;
    case 'work': fxMesh(G.ring, 0x7dffa8, S.home.x, S.home.z, .1, 1, 4, .6, true); burst(S.home.x, S.home.z, 0x7dffa8, 14, 4, .18, .7, 1.5); AU.S.built(); return;
    case 'spawn': fxColumn(f.x, f.z, 0x65f6ff); fxMesh(G.ring, 0x65f6ff, f.x, f.z, .06, .3, 2.2, .4, true); pendingDrop.add(f.id); AU.S.built(); return;
    case 'capture': fxMesh(G.ring, 0x65f6ff, f.x, f.z, .06, .5, 4, .6, true); burst(f.x, f.z, 0x65f6ff, 14, 5, .18, .7); AU.S.capture(); return;
    case 'novaWarn': fxMesh(G.ring, 0xffd166, f.x, f.z, .1, .5, 6, 1, true); fxMesh(G.ring, 0xffd166, f.x, f.z, .1, .5, 6, 1.6, true); banner('☄ NOVA', '発動まで3秒　味方と拠点も巻き込む', 'boss', 2.4); AU.S.alarm(); return;
    case 'nova': {
      const R = Math.max(mapW, mapD) * 1.2;
      fxMesh(G.sph, 0xfff1b0, f.x, f.z, .5, 1, 9, .5); fxMesh(G.ring, 0xffd166, f.x, f.z, .2, 1, R, 1.1, true); fxMesh(G.ring, 0xffffff, f.x, f.z, .3, 1, R * .8, .8, true);
      burst(f.x, f.z, 0xfff1b0, 60, 16, .35, 1.2, 1, 1.5); const h = $('hitFlash'); h.classList.add('nova', 'on'); setTimeout(() => h.classList.remove('on', 'nova'), 120);
      AU.S.blast(true); setTimeout(() => AU.S.blast(true), 120); shake(1.2, .9); return;
    }
    case 'boss': banner(f.final ? 'OMEGA' : 'WARNING', (f.name || '模倣機') + ' 接近', 'boss', 3); AU.S.boss(); shake(f.final ? .6 : .25, .8); return;
    case 'abyssPhase': fxMesh(G.ring, f.last ? 0xff3b8a : 0xb05cff, f.x, f.z, .1, 1, f.last ? 34 : 22, f.last ? 2 : 1.4, true); banner('OMEGA ABYSS', f.last ? '最終形態' : '深淵が深まる', 'boss', f.last ? 3.4 : 2.4); AU.S.boss(); shake(f.last ? 1 : .5, f.last ? 1.4 : .7); return;
    case 'sweepWarn': fxMesh(G.ring, 0xff2d55, f.x, f.z, .1, 2, 6, .8, true); return;
    case 'omegaPhase': fxMesh(G.ring, 0xff3bd0, f.x, f.z, .1, 1, 18, 1.2, true); fxMesh(G.sph, 0xb06cff, f.x, f.z, 1.5, 1, 8, .7); banner('OMEGA原型', f.n === 2 ? '最終形態' : '形態変化', 'boss', 2.4); AU.S.boss(); shake(.7, .8); return;
    case 'warp': { const l = makeLine(new T.LineBasicMaterial({ color: 0xb06cff })); setLine(l, f.x, f.z, f.x2, f.z2); l.position.y = .6; scene.add(l); setTimeout(() => { scene.remove(l); l.geometry.dispose(); l.material.dispose(); }, 160); fxMesh(G.ring, 0xb06cff, f.x2, f.z2, .1, .3, 1.6, .4, true); return; }
    case 'rift': banner('RIFT', '新たな裂け目が開いた', 'boss', 2); AU.S.alarm(); return;
    case 'basehit': {
      fxMesh(G.ring, 0xff2d55, f.x, f.z, .2, .3, 1.4, .4, true);
      const now = performance.now();
      if (now - lastFlash > 900) { lastFlash = now; const h = $('hitFlash'); h.classList.add('on'); requestAnimationFrame(() => h.classList.remove('on')); shake(.12, .2); AU.S.alarm(); }
      return;
    }
  }
}
function updFx(dt) {
  for (let i = fxs.length - 1; i >= 0; i--) {
    const f = fxs[i]; f.t += dt; const k = Math.min(1, f.t / f.dur);
    if (f.col) { const w = f.from * (1 - k * .8); f.m.scale.set(w, 14, w); } else f.m.scale.setScalar(f.from + (f.to - f.from) * k);
    f.m.material.opacity = .9 * (1 - k);
    if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); fxs.splice(i, 1); }
  }
}
function floatText(x, z, text) {
  if (!SET.nums) return;
  const p = new T.Vector3(x, 1, z).project(cam); if (p.z > 1) return;
  const d = document.createElement('div'); d.className = 'float'; d.textContent = text;
  d.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - p.y) / 2 * innerHeight) + 'px';
  $('floats').appendChild(d); setTimeout(() => d.remove(), 800);
}
function toast(text, kind = 'info') {
  const box = $('toasts'), d = document.createElement('div');
  d.className = 'toast ' + kind; d.textContent = text; box.prepend(d);
  const life = kind === 'new' ? 5000 : kind === 'bad' ? 3200 : kind === 'warn' || kind === 'good' ? 2600 : 1800;
  setTimeout(() => d.classList.add('out'), life); setTimeout(() => d.remove(), life + 400);
  while (box.children.length > 3) box.lastChild.remove();
}

// ---------- 入力：タップで選択・移動 ----------
const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(), ndc = new T.Vector2();
function toWorld(px, py) {
  ndc.set(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, cam);
  return ray.ray.intersectPlane(ground, hit) ? { x: hit.x, z: hit.z } : null;
}
// 1本指：短く触れて離す＝タップ、動かす＝スワイプ移動。2本指：ピンチで拡大縮小
const ptrs = new Map(); let gest = null;
canvas.addEventListener('pointerdown', e => {
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) gest = { type: 'tap', x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now() };
  else if (ptrs.size === 2 && !pilot) { const [a, b] = [...ptrs.values()]; gest = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: camS.zoom }; }
});
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId) || !gest) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pilot) { pilotMove(e); return; }
  if (gest.type === 'pinch' && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()];
    zoomAt(gest.z0 * Math.hypot(a.x - b.x, a.y - b.y) / gest.d0, (a.x + b.x) / 2, (a.y + b.y) / 2);
  } else if (ptrs.size === 1) {
    if (gest.type === 'tap' && Math.hypot(e.clientX - gest.x0, e.clientY - gest.y0) > 12) gest.type = 'pan';
    if (gest.type === 'pan') panBy(e.clientX - gest.lx, e.clientY - gest.ly);
    gest.lx = e.clientX; gest.ly = e.clientY;
  }
});
function ptrEnd(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (gest && gest.type === 'tap' && ptrs.size === 0 && performance.now() - gest.t < 700) (pilot ? pilotTap : tap)(e.clientX, e.clientY);
  if (ptrs.size === 0) gest = null;
  else { const p = [...ptrs.values()][0]; gest = { type: 'pan', lx: p.x, ly: p.y }; } // ピンチの後はタップ扱いにしない
}
canvas.addEventListener('pointerup', ptrEnd);
canvas.addEventListener('pointercancel', ptrEnd);
canvas.addEventListener('wheel', e => { e.preventDefault(); if (pilot) return; zoomAt(camS.zoom * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
function tap(px, py) {
  if (mode !== 'play' || paused || building) return;
  const w = toWorld(px, py); if (!w) return;
  // ロボットは背が高いので、見た目の中心（少し奥）で当たりを取る
  // 画面上の距離で選ぶ（縮小表示でも指で選びやすいように、見た目の中心から 38px 以内か、地図上で 1.35 以内）
  let best = null, bd = 1e9;
  for (const r of S.robots) {
    const v = views.get(r.id); tagV.set(r.x, v ? v.barY * .5 : .8, r.z).project(oCam);
    const sd = Math.hypot((tagV.x + 1) / 2 * innerWidth - px, (1 - tagV.y) / 2 * innerHeight - py), wd = Math.hypot(r.x - w.x, r.z - .45 - w.z);
    const sc = Math.min(sd / 38, wd / 1.35); if (sc < 1 && sc < bd) { bd = sc; best = r; }
  }
  if (best) { sel = sel === best ? null : best; if (sel) tutDone('sel'); updInfo(); return; }
  if (sel) {
    if (w.x < MAP.minX - .5 || w.x > MAP.maxX + .5 || w.z < MAP.minZ - .5 || w.z > MAP.maxZ + .5) { sel = null; updInfo(); toast('選択を解除'); return; } // 戦場の外は移動先にしない
    moveRobot(sel, w.x, w.z, S); tutDone('moved');
    marker.position.set(sel.tx, .06, sel.tz); marker.visible = true; markerT = .6;
    sel = null; updInfo();
  }
}

// ---------- 自操作（乗る）：肩越しの3D視点 ----------
// 乗っている間：機体は動かない／時間は通常どおり流れる／ロックした敵が射程内の武器はそれを撃ち、ほかの武器は自動で全方向を狙う
let pYawT = 0, pWeapEls = [], runSeenE = new Set();
// 初めて見る敵：一度だけ説明を出す（SAVE.seenE に記録）
function checkNewEnemies() {
  for (const e of S.enemies) if (!runSeenE.has(e.type)) {
    runSeenE.add(e.type); SAVE.seenE = SAVE.seenE || {};
    if (!SAVE.seenE[e.type] && ENEMIES[e.type].desc) { SAVE.seenE[e.type] = 1; saveNow(); toast('NEW 敵：' + ENEMIES[e.type].name + '　' + ENEMIES[e.type].desc, 'new'); }
  }
}
const PV = new T.Vector3();
function pilotFov(asp) { return Math.max(58, Math.min(96, 2 * Math.atan(Math.tan(50 * Math.PI / 180) / asp) * 180 / Math.PI)); }
function enterPilot(r) {
  if (!r || r.dead || mode !== 'play' || paused || building || !S.allow.pilot) return;
  RD.setPilot(S, r); pilot = r; pYawT = r.aimYaw = r.face; sel = null; cam = pCam; scene.fog = FOG_P; tutDone('rode');
  document.body.classList.add('piloting'); setRoster(false); updInfo(); fit();
  $('pName').textContent = r.name + ' ' + r.weapons.map(w => w.def.icon).join('');
  $('pWeap').innerHTML = r.weapons.map(w => '<div class="pw"><span class="pn">' + w.def.icon + ' ' + esc(w.def.name) + '</span><span class="pc"><i></i></span><b></b></div>').join('');
  pWeapEls = [...$('pWeap').children];
  banner('搭乗', '連射・威力・射程が上がる。機体は動かない', 'start', 1.6);
}
function exitPilot(msg) {
  if (!pilot) return;
  const r = pilot; RD.setPilot(S, null); pilot = null; cam = oCam; scene.fog = null;
  document.body.classList.remove('piloting'); $('lockMk').style.display = 'none';
  if (!r.dead) { camS.x = r.x; camS.z = r.z; }
  fit(); updInfo(); if (msg) toast(msg, 'bad');
}
function pilotMove(e) {
  if (!gest || ptrs.size !== 1) return;
  if (gest.type === 'tap' && Math.hypot(e.clientX - gest.x0, e.clientY - gest.y0) > 10) gest.type = 'turn';
  if (gest.type === 'turn' || gest.type === 'pan') { pilot.aimYaw -= (e.clientX - gest.lx) * 2.6 / Math.max(320, innerWidth); pYawT = pilot.aimYaw; }
  gest.lx = e.clientX; gest.ly = e.clientY;
}
// タップした位置に一番近い敵（画面上で48px以内）をロック。何もなければロック解除
function pilotTap(px, py) {
  if (mode !== 'play' || paused || building || !pilot) return;
  let best = null, bd = 48 * 48;
  for (const e of S.enemies.concat(S.ebases)) {
    if (e.dead || Math.hypot(e.x - pilot.x, e.z - pilot.z) > 70) continue;
    PV.set(e.x, e.ebase ? 1.2 : .6, e.z).project(pCam); if (PV.z > 1) continue;
    const d = ((PV.x + 1) / 2 * innerWidth - px) ** 2 + ((1 - PV.y) / 2 * innerHeight - py) ** 2;
    if (d < bd) { bd = d; best = e; }
  }
  RD.setLock(pilot, best);
}
function turnTo(yaw) { pYawT = yaw; }
const radar = $('radar'), rctx = radar.getContext('2d'), RADAR_R = 26;
radar.addEventListener('pointerdown', e => { // レーダーをタップ：その方向を向く
  e.stopPropagation(); if (!pilot) return;
  const b = radar.getBoundingClientRect(), rx = e.clientX - b.left - b.width / 2, fz = -(e.clientY - b.top - b.height / 2);
  if (Math.hypot(rx, fz) < 6) return;
  const f = pilot.aimYaw, wx = Math.sin(f) * fz - Math.cos(f) * rx, wz = Math.cos(f) * fz + Math.sin(f) * rx;
  turnTo(Math.atan2(wx, wz));
});
function drawRadar() {
  const dpr = Math.min(2, devicePixelRatio || 1), W = radar.clientWidth || 128;
  if (radar.width !== Math.round(W * dpr)) { radar.width = radar.height = Math.round(W * dpr); }
  const c = rctx, h = W / 2, sc = h / RADAR_R, r = pilot, f = r.aimYaw, cs = Math.cos(f), sn = Math.sin(f);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, W);
  c.fillStyle = '#050a1ccc'; c.beginPath(); c.arc(h, h, h - 1, 0, 7); c.fill();
  c.strokeStyle = '#2f4c74'; c.lineWidth = 1; c.beginPath(); c.arc(h, h, h - 1, 0, 7); c.arc(h, h, h / 2, 0, 7); c.stroke();
  // 視野（画面に映る範囲のめやす）
  const hf = Math.atan(Math.tan(pCam.fov * Math.PI / 360) * pCam.aspect);
  c.fillStyle = '#65f6ff14'; c.beginPath(); c.moveTo(h, h); c.arc(h, h, h - 1, -Math.PI / 2 - hf, -Math.PI / 2 + hf); c.closePath(); c.fill();
  // 射程（乗っているときの値）
  const R = Math.max(...r.weapons.map(w => (w.def.range || w.def.trigger || 1) * r.rangeMul)) * CFG.pilot.range;
  c.strokeStyle = '#65f6ff66'; c.setLineDash([3, 3]); c.beginPath(); c.arc(h, h, Math.min(h - 1, R * sc), 0, 7); c.stroke(); c.setLineDash([]);
  const pt = (x, z) => { const dx = x - r.x, dz = z - r.z, fw = dx * sn + dz * cs, rt = -dx * cs + dz * sn; return [h + rt * sc, h - fw * sc, Math.hypot(dx, dz)]; };
  const dot = (x, z, col, s) => { const [px, py, d] = pt(x, z); if (d > RADAR_R) return; c.fillStyle = col; c.fillRect(px - s / 2, py - s / 2, s, s); };
  dot(S.home.x, S.home.z, '#ffd166', 7);
  for (const o of S.outposts) dot(o.x, o.z, o.owner === 'p' ? '#4dabff' : o.owner === 'e' ? '#ff4d6d' : '#9fb6d6', 5);
  for (const b of S.ebases) if (!b.dead) dot(b.x, b.z, '#ff7a90', 8);
  for (const e of S.enemies) if (!e.dead) dot(e.x, e.z, e.def.boss ? '#ffffff' : '#ff4d6d', e.def.boss ? 6 : e.def.inst ? 2 : 3);
  for (const o of S.robots) if (o !== r) dot(o.x, o.z, '#65f6ff', 4);
  if (r.lock && !r.lock.dead) { const [px, py, d] = pt(r.lock.x, r.lock.z); const k = Math.min(1, (RADAR_R - 1) / Math.max(d, .01)); c.strokeStyle = '#ffd166'; c.lineWidth = 1.5; c.beginPath(); c.arc(h + (px - h) * k, h + (py - h) * k, 5, 0, 7); c.stroke(); }
  c.fillStyle = '#65f6ff'; c.beginPath(); c.moveTo(h, h - 6); c.lineTo(h - 4, h + 4); c.lineTo(h + 4, h + 4); c.closePath(); c.fill();
}
function updPilot(dt) {
  if (!pilot) return;
  const r = pilot;
  if (r.dead || mode !== 'play' || !S || !S.robots.includes(r)) { exitPilot(r.dead ? '搭乗機が撃破された' : ''); return; }
  r.aimYaw = lerpAngle(r.aimYaw, pYawT, 1 - Math.exp(-10 * dt));
  const f = r.aimYaw, fx = Math.sin(f), fz = Math.cos(f), sc = TIER[r.body.tier].scale;
  // 肩越し：機体の右後ろ上から、前方を見る（機体は画面の左下に小さめに入る）
  // 縦長の画面は上が空になりやすいので、少し高く・手前を見下ろす
  const t = Math.max(0, Math.min(1, (pCam.aspect - .5))), back = 6.2 * sc, side = 1.9 * sc, ht = (4.8 - 1.4 * t) * sc, look = 8 + 8 * t;
  pCam.position.set(r.x - fx * back - fz * side, ht, r.z - fz * back + fx * side);
  pCam.lookAt(r.x + fx * look - fz * side * .5, 0, r.z + fz * look + fx * side * .5);
  if (r.lock && r.lock.dead) RD.setLock(r, null);
  // ロック表示
  const mk = $('lockMk'), L = r.lock;
  let on = 0; r.weapons.forEach((w, i) => { const el = pWeapEls[i]; if (!el) return; const k = w.cdMax ? Math.max(0, 1 - w.cd / w.cdMax) : 1;
    el.querySelector('i').style.width = (k * 100) + '%'; const lk = !!(L && w.onLock); if (lk) on++;
    el.classList.toggle('lk', lk); el.lastChild.textContent = !L ? '自動' : lk ? '◎ロック' : '自動'; });
  if (L) {
    PV.set(L.x, L.ebase ? 1.2 : .6, L.z).project(pCam);
    let x = (PV.x + 1) / 2 * innerWidth, y = (1 - PV.y) / 2 * innerHeight; const back = PV.z > 1;
    if (back) { x = innerWidth - x; y = innerHeight - y; }
    const m = 30, off = back || x < m || x > innerWidth - m || y < m || y > innerHeight - m;
    x = Math.max(m, Math.min(innerWidth - m, x)); y = Math.max(m, Math.min(innerHeight - m, y));
    mk.style.display = 'block'; mk.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
    mk.className = (on ? 'in' : '') + (off ? ' off' : '');
    mk.lastChild.textContent = Math.round(Math.hypot(L.x - r.x, L.z - r.z)) + 'm' + (on ? ' ◎' + on : ' 射程外');
  } else mk.style.display = 'none';
  setText('pHint', L ? 'ロック中：射程に入った武器が狙う ・ 何もない所をタップで解除' : 'ドラッグで旋回 ・ 敵をタップでロック');
  $('pHp').style.width = Math.max(0, r.hp / r.maxHp * 100) + '%'; $('pHp').className = r.hp < r.maxHp * .3 ? 'low' : '';
  $('pShW').style.display = r.maxShield ? '' : 'none'; if (r.maxShield) $('pSh').style.width = Math.max(0, r.shield / r.maxShield * 100) + '%';
  setText('pHpN', '❤' + Math.ceil(r.hp) + (r.maxShield ? ' 🛡' + Math.ceil(r.shield) : ''));
  drawRadar();
}
$('pExit').addEventListener('click', () => exitPilot());
$('pTurn').addEventListener('click', () => { if (pilot) turnTo(pYawT + Math.PI); });
$('pBuild').addEventListener('click', () => openBuild());
$('info').addEventListener('click', e => { if (e.target.closest('[data-ride]') && sel) enterPilot(sel); else if (e.target.closest('[data-desel]')) { sel = null; updInfo(); } });

// ---------- 稼働中ロボット一覧（右端・折りたたみ） ----------
let rosterOpen = false;
const rosterEls = new Map();
function setRoster(open) { rosterOpen = open; $('roster').classList.toggle('open', open); }
$('rosterTab').addEventListener('click', () => setRoster(!rosterOpen));
$('rosterList').addEventListener('click', e => {
  const c = e.target.closest('[data-id]'); if (!c || mode !== 'play' || paused || building) return;
  const r = S.robots.find(x => x.id === +c.dataset.id); if (!r) return;
  if (e.target.closest('[data-ride]')) { enterPilot(r); return; }
  sel = sel === r ? null : r; if (sel) tutDone('sel'); updInfo();
  if (sel && innerWidth < 700) setRoster(false); // スマホでは閉じて、移動先をタップしやすくする
});
function robotState(r) {
  if (S.t - r.hitT < 1) return ['被弾', 'bad'];
  if (S.t - r.fireT < .8) return ['交戦中', 'fight'];
  if (r.moving) return ['移動中', 'move'];
  return ['待機', ''];
}
function updRoster() {
  const list = $('rosterList'), alive = new Set();
  for (const r of S.robots.slice().sort((a, b) => a.slot - b.slot)) {
    alive.add(r.id);
    let el = rosterEls.get(r.id);
    if (!el) {
      el = document.createElement('button'); el.className = 'rcard'; el.dataset.id = r.id;
      el.innerHTML = '<div class="rn"><span class="num"></span><b></b><span class="rw"></span></div><div class="rb"><i></i></div><div class="rr"><span class="rs"></span>' + (S.allow.pilot ? '<span class="ride" data-ride>🎮 乗る</span>' : '') + '</div>';
      el.querySelector('.num').textContent = r.slot; el.querySelector('b').textContent = r.body.name; el.querySelector('.rw').textContent = r.weapons.map(w => w.def.icon).join('');
      list.appendChild(el); rosterEls.set(r.id, el);
    }
    const [st, cls] = robotState(r), k = Math.max(0, r.hp / r.maxHp);
    el.classList.toggle('on', sel === r);
    const bar = el.querySelector('.rb i'); bar.style.width = (k * 100) + '%'; bar.className = k < .3 ? 'low' : '';
    const sEl = el.querySelector('.rs'), txt = st + ' ❤' + Math.ceil(r.hp) + (r.maxShield ? ' 🛡' + Math.ceil(r.shield) : '');
    if (sEl.textContent !== txt) { sEl.textContent = txt; sEl.className = 'rs ' + cls; }
  }
  for (const [id, el] of rosterEls) if (!alive.has(id)) { el.remove(); rosterEls.delete(id); }
  setText('rTabN', String(S.robots.length));
  const pips = S.robots.slice().sort((a, b) => a.slot - b.slot).map(r => '<i style="width:' + Math.round(Math.max(0, r.hp / r.maxHp) * 100) + '%" class="' + (sel === r ? 'on' : '') + '"></i>').join('');
  if (hudCache.pips !== pips) { hudCache.pips = pips; $('rTabPips').innerHTML = pips; }
}

// ---------- HUD ----------
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function updHud() {
  const left = S.st.goal === 'endless' ? S.t : S.st.time - S.t; // エンドレスは経過時間を出す
  setText('hTime', fmtT(left)); $('hTime').classList.toggle('low', S.st.goal !== 'endless' && left <= 15);
  setText('hPts', String(S.pts));
  const g = S.st.goal;
  const ebLeft = S.ebases.filter(b => !b.dead).length;
  const leftE = g === 'clear' ? S.spawners.reduce((a, x) => a + x.n, 0) + S.waves.slice(S.waveIdx).reduce((a, w) => a + w[2], 0) + S.enemies.filter(e => e.state !== 'guard').length : 0;
  setText('hGoal', (g === 'points' ? '🎯⭐' + S.st.goalPts + ' ' : g === 'boss' ? '👹' + (S.st.bossCount > 1 && !(S.st.hideCount && !S.bossKills) ? (S.bossKills || 0) + '/' + S.st.bossCount + ' ' : '') + (S.enemies.some(e => e.def.boss) ? '撃破せよ ' : '接近中 ') : g === 'escort' && S.convoy ? '🚚' + Math.floor(S.convoy.d / S.convoy.P.len * 100) + '% ❤' + Math.ceil(S.convoy.hp) + ' ' : g === 'clear' ? '👾残り' + leftE + ' ' : '') + (S.ebases.length ? '🏭' + ebLeft + '/' + S.ebases.length : '') + (g === 'conquer' ? ' 🚩' + S.outposts.filter(o => o.owner === 'p').length + '/' + S.outposts.length : ''));
  $('hGoal').style.display = $('hGoal').textContent ? '' : 'none';
  $('hPts').classList.toggle('goalok', g === 'points' && S.pts >= S.st.goalPts * .8);
  setText('hBots', S.robots.length + '/' + RD.capOf(S) + (S.queue.length ? '+' + S.queue.length : ''));
  setText('hBaseN', Math.ceil(S.baseHP) + (S.homeShield > 0 ? ' 🛡' + Math.ceil(S.homeShield) : ''));
  const k = S.baseHP / CFG.baseHP;
  $('hBase').style.width = (k * 100) + '%'; $('hBaseBar').classList.toggle('hurt', k < .5);
  // 建造キュー
  let busy = 0;
  const q = $('queue'), html = S.queue.map((it, i) => {
    const ready = it.prog >= it.time, act = !ready && busy++ < S.lines, op = S.outposts[it.at];
    const st = ready ? (op && op.owner !== 'p' ? ' ⚠陣地喪失' : ' 出撃待ち') : act ? ' ' + Math.max(0, it.time - it.prog).toFixed(1) + 's' : ' 待機';
    return '<div class="qchip' + (ready ? ' ready' : act ? '' : ' wait') + '"><span class="num">予' + (i + 1) + '</span>' + esc(it.body.name) + ' ' + it.wids.map(w => WEAPONS[w].icon).join('') + (op ? '🚩' + op.label : '') + st + '<i style="width:' + (it.prog / it.time * 100) + '%"></i></div>';
  }).join('');
  if (hudCache.queue !== html) { hudCache.queue = html; q.innerHTML = html; }
  if (sel && sel.dead) sel = null;
  updInfo(); updRoster();
}
// 初めての人への案内：一度できたことは二度と出さない（SAVE.tut に記録）
function tutDone(k) { SAVE.tut = SAVE.tut || {}; if (!SAVE.tut[k]) { SAVE.tut[k] = 1; saveNow(); } }
function coachTip() {
  if (mode !== 'play' || building || paused || pilot || !S) return null;
  const t = SAVE.tut || {};
  if (!t.built) return S.queue.length ? ['⏱', '建造中…できあがると拠点から出撃する'] : ['🔧', '右下の「建造」でロボットを作ろう', 'build'];
  if (!t.sel && S.robots.length && !sel) return ['👆', 'ロボットをタップして選ぼう', 'robot'];
  if (S.allow.pilot && !t.rode && S.t > 8 && S.robots.length && !sel) return ['🎮', 'ロボットを選んで「乗る」と、自分で操縦できる'];
  return null;
}
function updInfo() {
  const el = $('info'), tip = sel ? null : coachTip();
  const key = sel ? 'sel' + sel.id + (SAVE.tut && SAVE.tut.moved ? 'm' : '') : tip ? 'tip' + tip[1] : 'hint' + (S && S.robots.length ? 1 : S && S.queue.length ? 2 : 0);
  if (hudCache.infoKey !== key) {
    hudCache.infoKey = key;
    if (sel) el.innerHTML = '<div class="selp"><span class="num">' + sel.slot + '</span><div class="sn"><b>' + esc(sel.body.name) + ' <span class="wi">' + sel.weapons.map(w => w.def.icon).join('') + '</span></b><span class="hpb"><i></i></span></div>' + (S.allow.pilot ? '<button class="ride" data-ride>🎮 乗る</button>' : '') + '<button class="desel" data-desel>✕<small>解除</small></button></div>' +
      '<div class="selhint"><span class="slow">◷スロー</span>' + (SAVE.tut && SAVE.tut.moved ? '地面をタップで移動' : '<b>地面をタップすると、そこへ移動する</b>') + '<span class="dim">　解除は ✕ か、ロボットをもう一度タップ</span></div>';
    else if (tip) el.innerHTML = '<div class="coach"><span>' + tip[0] + '</span>' + esc(tip[1]) + '</div>';
    else el.innerHTML = '<div class="hint">' + esc(S && S.robots.length ? 'ロボットをタップ → 地面をタップで移動' : S && S.queue.length ? '建造中…完成したら出撃する' : '🔧 建造からロボットを作ろう') + '</div>';
    el.className = sel ? 'sel' : tip ? 'tip' : '';
    document.body.classList.toggle('selecting', !!sel);
  }
  if (sel) { const i = el.querySelector('.hpb i'); if (i) { const k = Math.max(0, sel.hp / sel.maxHp); i.style.width = (k * 100) + '%'; i.className = k < .3 ? 'low' : ''; } }
  const tg = tip && tip[2];
  $('buildBtn').classList.toggle('pulse', tg === 'build' || (mode === 'play' && !!S && !S.robots.length && !S.queue.length && !building));
  document.body.classList.toggle('coachRobot', tg === 'robot');
}

// ---------- 建造画面 ----------
function plusText(p) { return Object.keys(p).map(k => PLUS[k].icon + PLUS[k].name + PLUS[k].fmt(p[k])).join(' '); }
function openBuild() {
  if (mode !== 'play') return;
  building = true; sel = null; updInfo(); canvas.classList.add('frozen');
  uiBody = null; uiW = new Set(); uiTab = 'robot'; uiWork = null; // 毎回まっさらな状態から選ぶ
  renderBuild(); $('buildM').classList.add('show'); $('buildM').querySelector('.card').scrollTop = 0;
}
function closeBuild() { building = false; $('buildM').classList.remove('show'); canvas.classList.remove('frozen'); }
function bodyRow(b, attrs, cls) {
  return '<button class="item ' + (cls || '') + '" ' + attrs + '>' +
    '<div class="l1"><span class="tier ' + b.tier + '">' + TIER[b.tier].name + '</span><b>' + esc(b.name) + '</b><span class="sp"></span><span class="cost">⭐' + b.cost + '</span></div>' +
    '<div class="l2"><span>❤HP ' + b.hp + '</span><span>👟速度 ' + b.speed + '</span><span>⏱建造 ' + b.build + 's</span><span class="plus">' + (b.note ? esc(b.note) + ' ' : '') + (plusText(b.plus) || (b.note ? '' : '特性なし')) + '</span></div></button>';
}
function renderBuild() {
  $('bPts').textContent = S.pts;
  $('bLine').style.display = S.allow.line2 ? '' : 'none';
  $('bLine').innerHTML = '🏗 建造ライン <b>' + S.lines + '/2</b>' + (S.lines < 2 ? '<button id="lineBtn" class="chip"' + (S.pts < CFG.line2Cost ? ' disabled' : '') + '>2本目を開放 ⭐' + CFG.line2Cost + '</button><span class="dim">同時に2機建造できる</span>' : '<span class="dim">2機同時に建造できる</span>');
  if ($('lineBtn')) $('lineBtn').onclick = () => { const err = buyLine(S); if (err) toast(err, 'warn'); renderBuild(); };
  const step2 = !!uiBody;
  const anyWork = Object.keys(WORKS).some(id => S.allow[id]); if (!anyWork) uiTab = 'robot';
  $('bTabs').style.display = step2 || !anyWork ? 'none' : '';
  $('bTabs').innerHTML = '<button data-tab="robot" class="' + (uiTab === 'robot' ? 'on' : '') + '">🤖 ロボット</button><button data-tab="works" class="' + (uiTab === 'works' ? 'on' : '') + (S.baseHP < CFG.baseHP * .5 ? ' warn' : '') + '">🏗 拠点工事 <small>🏠' + Math.ceil(S.baseHP) + '</small></button>';
  $('bStep1').style.display = !step2 && uiTab === 'robot' ? '' : 'none';
  $('bWorksPane').style.display = !step2 && uiTab === 'works' ? '' : 'none';
  $('bFoot1').style.display = step2 ? 'none' : '';
  $('bStep2').style.display = step2 ? '' : 'none';
  if (!step2) {
    const minW = Math.min(...Object.keys(WEAPONS).filter(id => RD.weaponAllowed(S, id)).map(id => WEAPONS[id].cost)), full = S.queue.length >= CFG.queueMax;
    $('bNote1').innerHTML = full ? '<div class="note">予約は' + CFG.queueMax + '機までです。建造か出撃が進むまで待ってください</div>' : S.robots.length >= RD.capOf(S) ? '<div class="note">' + (S.allow.reserve ? '出撃中が上限（' + RD.capOf(S) + '機）です。予約した機体は、誰かが倒れたらすぐ出撃します' : '出撃枠がいっぱいです（' + RD.capOf(S) + '機）。誰かが倒れると作れる') + '</div>' : '';
    const capFull = !S.allow.reserve && S.robots.length + S.queue.filter(q => !q.work).length >= RD.capOf(S);
    $('bodyList').innerHTML = S.bodies.map((b, i) => bodyRow(b, 'data-b="' + i + '"', (full || capFull || S.pts < b.cost + minW) ? 'dis' : '')).join('');
    const qn = id => S.queue.filter(q => q.work === id).length;
    $('bWorks').innerHTML = '<div class="dim" style="margin:6px 0">工事を選んでから、下のボタンで頼む。建造ラインの時間を使うが、出撃数には数えない</div>' +
      '<div class="basest">🏠拠点HP <b>' + Math.ceil(S.baseHP) + '/' + CFG.baseHP + '</b> ・ 砲台 <b>' + (S.works.turret || 0) + '/' + WORKS.turret.max + '</b> ・ 盾 <b>' + (S.homeShield > 0 ? Math.ceil(S.homeShield) : 'なし') + '</b></div>' +
      '<div class="wgrid">' + Object.entries(WORKS).filter(([id]) => S.allow[id]).map(([id, w]) => {
        const err = workCheck(S, id), n = qn(id);
        return '<button class="wcard' + (uiWork === id ? ' on' : '') + (err && err !== 'ポイントが足りません' ? ' dis' : '') + '" data-work="' + id + '"><div class="wn"><span class="chk">' + (uiWork === id ? '✓' : '') + '</span><b>' + w.icon + ' ' + esc(w.name) + '</b></div><div class="ws"><span class="cost">⭐' + workCost(S, id) + '</span><span>⏱' + w.build + 's</span>' + (n ? '<span class="rsv">予約中' + (n > 1 ? '×' + n : '') + '</span>' : '') + '</div><div class="wd">' + esc(w.desc) + '</div></button>';
      }).join('') + '</div>';
    const ob = $('bOrder'); ob.style.display = uiTab === 'works' ? '' : 'none';
    if (uiWork) {
      const w = WORKS[uiWork], err = workCheck(S, uiWork), n = qn(uiWork);
      ob.innerHTML = w.icon + ' ' + (n ? 'もう1回頼む' : esc(w.name) + 'を頼む') + ' <small>⭐' + workCost(S, uiWork) + '・' + w.build + '秒</small>';
      ob.disabled = !!err || ob.dataset.lock === '1';
      $('bWorkSum').innerHTML = uiTab === 'works' ? (err ? '<div class="err">' + esc(err) + '</div>' : n ? '<div class="dim">' + esc(w.name) + 'は予約中' + (n > 1 ? '（' + n + '件）' : '') + '。建造ラインが空くと始まる</div>' : '') : '';
    } else { ob.textContent = '工事を選んでください'; ob.disabled = true; $('bWorkSum').innerHTML = ''; }
    return;
  }
  $('bChosen').innerHTML = bodyRow(uiBody, '', 'on').replace(/^<button/, '<div').replace(/<\/button>$/, '</div>');
  const ops = S.outposts.map((o, i) => [o, i]).filter(([o]) => o.owner === 'p');
  if (uiAt >= 0 && !(S.outposts[uiAt] && S.outposts[uiAt].owner === 'p')) uiAt = -1;
  $('bAt').innerHTML = ops.length ? '<div class="sec">出撃地点</div><div class="chips">' + [['拠点', -1]].concat(ops.map(([o, i]) => ['🚩陣地' + o.label, i])).map(([n, i]) => '<button class="chip' + (uiAt === i ? ' on' : '') + '" data-at="' + i + '">' + n + '</button>').join('') + '</div>' : '';
  const wb = uiBody.wbMul || 1;
  $('wList').innerHTML = Object.entries(WEAPONS).filter(([id]) => RD.weaponAllowed(S, id)).sort((a, b) => (!!b[1].special * 2 + !!b[1].evo) - (!!a[1].special * 2 + !!a[1].evo)).map(([id, w]) =>
    '<button class="wcard' + (uiW.has(id) ? ' on' : '') + (w.evo ? ' evo' : '') + (w.special ? ' special' : '') + '" data-w="' + id + '">' +
    '<div class="wn"><span class="chk">' + (uiW.has(id) ? '✓' : '') + '</span><b>' + w.icon + ' ' + esc(w.name) + '</b></div>' +
    '<div class="ws"><span class="cost">⭐' + w.cost + '</span><span>⏱+' + Math.round(w.build * wb * 10) / 10 + 's</span>' + (w.evo ? '<span class="evotag">進化</span>' : '') + (w.special ? '<span class="evotag sp">試作</span>' : '') + '</div>' +
    '<div class="wst">' + wStats(w) + '</div>' +
    '<div class="wd">' + esc(w.desc) + '</div></button>').join('');
  const wids = [...uiW], c = buildCost(uiBody, wids), err = buildCheck(S, uiBody, wids);
  $('bSum').innerHTML = '合計 <b style="color:var(--gold)">⭐' + c.cost + '</b> ・ 建造 <b>' + c.time + 's</b> ・ 出撃 ' + S.robots.length + '/' + RD.capOf(S) + ' ・ 予約 ' + S.queue.length + '/' + CFG.queueMax +
    (S.queue.length ? '<div class="dim">建造ライン' + S.lines + '本で順番に建造（予約 ' + S.queue.length + '機）</div>' : '') +
    (err ? '<div class="err">' + esc(err) + '</div>' : '');
  $('bGo').disabled = !!err;
}
$('bodyList').addEventListener('click', e => {
  const b = e.target.closest('[data-b]'); if (!b || b.classList.contains('dis')) return;
  uiBody = S.bodies[+b.dataset.b]; uiW = new Set(); renderBuild(); $('buildM').querySelector('.card').scrollTop = 0;
});
$('wList').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; const id = b.dataset.w; uiW.has(id) ? uiW.delete(id) : uiW.add(id); renderBuild(); });
$('bTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; uiTab = b.dataset.tab; renderBuild(); });
$('bWorks').addEventListener('click', e => { const b = e.target.closest('[data-work]'); if (!b) return; uiWork = b.dataset.work; renderBuild(); });
$('bOrder').addEventListener('click', () => {
  if (!uiWork) return;
  const err = orderWork(S, uiWork), ob = $('bOrder');
  toast(err ? err : WORKS[uiWork].icon + ' ' + WORKS[uiWork].name + 'を予約', err ? 'warn' : 'good');
  ob.dataset.lock = '1'; setTimeout(() => { ob.dataset.lock = ''; if (building) renderBuild(); }, 600); // 連打で重ねて頼まないよう少し待つ
  renderBuild();
});
$('bAt').addEventListener('click', e => { const b = e.target.closest('[data-at]'); if (!b) return; uiAt = +b.dataset.at; renderBuild(); });
$('bBack').addEventListener('click', () => { uiBody = null; uiW = new Set(); renderBuild(); });
$('bClose').addEventListener('click', closeBuild);
$('buildM').addEventListener('click', e => { if (e.target === $('buildM')) closeBuild(); });
$('bGo').addEventListener('click', () => {
  const err = orderBuild(S, uiBody, [...uiW], uiAt);
  if (err) { renderBuild(); return; }
  toast('🔧 建造開始：' + uiBody.name); tutDone('built'); closeBuild(); updInfo();
});
$('buildBtn').addEventListener('click', openBuild);

// ---------- 画面遷移 ----------
function showOv(html, cls) { $('ovCard').innerHTML = html; $('ov').className = 'modal center show' + (cls ? ' ' + cls : ''); $('ovCard').scrollTop = 0; }
function hideOv() { $('ov').classList.remove('show'); }
function setMenu(on) { document.body.classList.toggle('menu', on); if (on) { document.body.classList.remove('darkst'); cam = pCam; scene.fog = FOG_M; hemi.intensity = 1.45; sun.intensity = 1.7; scene.background.setHex(0x050a1c); } else scene.fog = null; }
const cleared = id => !!(SAVE.clear && SAVE.clear[id]);
// ORDER：本編（序章〜第4章）。全作戦クリア・エンディングの判定に使う。EXO：エクストラ（第5章は4-4クリア、第6〜8章は第5章すべてクリアで解放）
const CH = RD.CHAPTERS, ORDER = CH.filter(c => !c.extra).flatMap(c => c.stages), EXO = CH.filter(c => c.extra).flatMap(c => c.stages), FULL = ORDER.concat(EXO);
const chOf = id => CH.find(c => c.stages.includes(id)) || CH[0];
const chOpen = c => !c.unlockBy || [].concat(c.unlockBy).every(cleared) || !!SAVE.allOpen;
// エンドレス・ステージ作成：第5章をすべてクリアすると解放
const C5 = (CH.find(c => c.id === 'c5') || { stages: [] }).stages;
const chSt = ids => CH.filter(c => ids.includes(c.id)).flatMap(c => c.stages), DEEP = chSt(['c6', 'c7', 'c8']), SPS = chSt(['c9', 'c10', 'c11']); // 深淵（第6〜8章）・スペシャル（Ⅰ〜Ⅲ）
const exDone = () => (C5.length && C5.every(cleared)) || !!SAVE.allOpen;
const nextStage = () => ORDER.find(id => !cleared(id)) || EXO.find(id => !cleared(id) && chOpen(chOf(id))) || null;
const stById = id => STAGES.find(s => s.id === id) || RD.SPECIAL[id];
const seen = k => !!(SAVE.seen && SAVE.seen[k]);
function markSeen(k) { SAVE.seen = SAVE.seen || {}; SAVE.seen[k] = 1; saveNow(); }
let uiCh = null, curHard = false;
const allClear = () => ORDER.every(cleared);
const clearedH = id => !!(SAVE.clearH && SAVE.clearH[id]);
// 段階的な解禁：その作戦で使えるもの・その作戦で初めて出るもの
const allowOf = id => RD.allowFor(id, cleared, !!SAVE.allOpen);
const FIRST_ENEMY = (() => { const m = {}, seenT = new Set(); for (const id of FULL) { const st = stById(id); for (const t of st.waves.map(w => w[1]).concat(st.garrison && (st.outposts || []).some(o => o[3] === 'e') ? st.garrison : [])) if (!seenT.has(t)) { seenT.add(t); (m[id] = m[id] || []).push(t); } } return m; })();
function newFeatures(id) { return id === ORDER[0] ? [] : Object.keys(RD.FEATURES).filter(f => RD.FEATURES[f] === id); } // 最初の作戦は「最初から使えるもの」なので出さない
function featLine(f) { const w = WEAPONS[f]; return w ? [w.icon, w.name, w.desc] : [RD.FEATURE_INFO[f].icon, RD.FEATURE_INFO[f].name, RD.FEATURE_INFO[f].desc]; }
function newHTML(id) {
  const fs = newFeatures(id), es = FIRST_ENEMY[id] || [];
  if (!fs.length && !es.length) return '';
  return '<div class="sec">NEW <span class="dim">この作戦から</span></div><div class="newl">' +
    fs.map(f => { const [i, n, d] = featLine(f); return '<div class="nw"><span class="nb">解禁</span><b>' + i + ' ' + esc(n) + '</b><span>' + esc(d) + '</span></div>'; }).join('') +
    es.map(t => '<div class="nw en"><span class="nb">新しい敵</span><b>' + esc(ENEMIES[t].name) + '</b>' + eStats(t) + '<span>' + esc(ENEMIES[t].desc) + '</span></div>').join('') + '</div>';
}
// 管制AI「アイ」の通信。行ごとに少しずつ表示する
function commHTML(lines, big) { return '<div class="comm' + (big ? ' big' : '') + '"><div class="who">📡 管制 アイ</div>' + lines.map((l, i) => '<p style="animation-delay:' + (i * (big ? .55 : .25)) + 's">' + esc(l) + '</p>').join('') + '</div>'; }
function chapterCard(c, kind, next) {
  markSeen(c.id + (kind === 'intro' ? 'i' : 'o'));
  showOv('<div class="chcard"><small>' + esc(c.no) + (kind === 'outro' ? '　完了' : '') + '</small><h1>' + esc(c.title) + '</h1>' + commHTML(kind === 'intro' ? c.intro : c.outro, true) +
    '<button class="primary big" id="chOk">' + (kind === 'intro' ? '了解' : '次へ') + '</button></div>', 'story');
  $('chOk').onclick = next;
}
// 作戦を開く：章の最初に来たときは章の通信から
function openStage(id) {
  const c = chOf(id);
  if (c.intro && !seen(c.id + 'i')) chapterCard(c, 'intro', () => stageDetail(id)); else stageDetail(id);
}
function titleScreen() {
  mode = 'title'; setMenu(true);
  showOv('<div class="hero">' +
    '<div class="logo"><small>FRONTLINE BASE DEFENSE</small><span>ROBOT</span><span>DEFENSE</span></div>' +
    '<p class="tagline">補給の途絶えた前線基地。<br>残った機材でロボットを組み、侵略者を食い止めろ。</p>' +
    (() => { const nx = nextStage(), any = ORDER.some(cleared), st = nx && stById(nx);
      return '<button class="primary big" id="goBtn">' + (st ? (any ? '▶ 続きから' : '▶ はじめる') + '<small>' + esc(st.name + '「' + st.sub + '」') + '</small>' : '▶ 作戦を選ぶ') + '</button>' +
        (any ? '<button class="ghost" id="selBtn">作戦一覧</button>' : ''); })() +
    (exDone() ? '<div class="minis"><button class="ghost" id="enBtn">♾ エンドレス</button><button class="ghost" id="crBtn">🛠 ステージ作成</button></div>' : '') +
    '<div class="minis"><button class="ghost" id="howBtn">📖 遊び方</button><button class="ghost" id="zkBtn">👾 図鑑</button><button class="ghost" id="rcBtn">📊 記録</button><button class="ghost" id="stBtn">⚙ 設定</button></div>' +
    (ORDER.every(id => SAVE.clear && SAVE.clear[id]) ? '<div class="ver" style="color:var(--gold)">🏆 全作戦クリア　🔥高難度 ' + ORDER.filter(id => SAVE.clearH && SAVE.clearH[id]).length + '/' + ORDER.length + '</div>' : '') +
    (cleared('v4') ? '<div class="ver" style="color:var(--cyan)">第5章 ' + C5.filter(cleared).length + '/' + C5.length + '</div>' : '') +
    (exDone() && DEEP.length ? '<div class="ver" style="color:#c77dff">深淵 ' + DEEP.filter(cleared).length + '/' + DEEP.length + '</div>' : '') +
    (SPS.length && chOpen(chOf(SPS[0])) ? '<div class="ver" style="color:var(--gold)">スペシャル ' + SPS.filter(cleared).length + '/' + SPS.length + '</div>' : '') +
    '</div>', 'hero');
  const nx = nextStage(); $('goBtn').onclick = () => nx ? openStage(nx) : stageSelect(); if ($('selBtn')) $('selBtn').onclick = stageSelect; $('howBtn').onclick = () => howTo(titleScreen);
  if ($('enBtn')) { $('enBtn').onclick = () => { curHard = false; stageDetail('endless'); }; $('crBtn').onclick = creatorScreen; }
  $('zkBtn').onclick = () => zukanScreen(titleScreen); $('rcBtn').onclick = () => recordScreen(titleScreen); $('stBtn').onclick = () => settingsScreen(titleScreen);
}
// 遊び方：1項目1行。細かいことはプレイ中の案内で出す
const HOW = [
  ['🔧', '作る', 'ボディ1つ＋武器を選ぶ。選んでいる間は時間が止まる'],
  ['👆', '動かす', 'ロボットをタップ → 地面をタップ。選んでいる間は時間が1/4'],
  ['🎯', '戦う', '射程内の敵を自動で撃つ。倒すと⭐が入る'],
  ['💥', '誤射に注意', '爆発・ビーム・自爆は味方のロボットにも当たる（武器の「⚠誤射あり」）。ふつうの弾は味方をすり抜ける'],
  ['🏭', '攻める', '敵拠点を壊すと⭐が多く入り、その方面の敵が減る'],
  ['🎮', '乗る', '自分で操縦。連射・威力・射程が上がるが、前しか見えず動けない'],
  ['🏗', '拠点工事', '⭐で拠点の修理・砲台・盾を頼める'],
  ['🚩', '陣地', '青い陣地は出撃地点に選べる。敵だけが近くにいると奪われる'],
];
function howTo(back) {
  showOv('<h1>遊び方</h1><div class="how">' + HOW.map(([i, t, d]) => '<div class="hw"><span class="hi">' + i + '</span><b>' + t + '</b><span>' + d + '</span></div>').join('') +
    '</div><p class="dim">地図はスワイプで移動、ピンチで拡大。⤢で全体表示。</p><div class="btns"><button class="primary" id="howOk">わかった</button></div>');
  $('howOk').onclick = back;
}
function stageEnemies(st) { return [...new Set(st.waves.map(w => w[1]))].map(t => ENEMIES[t].name); }
function goalChip(st) { return st.goal === 'points' ? '⭐' + st.goalPts + ' 貯める' : st.goal === 'bases' ? '🏭 ' + (st.ebases || []).length + 'か所 破壊' : st.goal === 'boss' ? '👹 ' + (st.bossName || '模倣機') + ' 撃破' : st.goal === 'escort' ? '🚚 補給車 護衛' : st.goal === 'clear' ? '👾 全滅させる' : '🛡 ' + fmtT(st.time) + ' 守る'; }
function stageNo(st) { return st.name.replace('序章-', ''); }
function stageSelect() {
  mode = 'select'; setMenu(true);
  const nx = nextStage();
  if (!uiCh) uiCh = chOf(nx || ORDER[0]).id;
  const c = CH.find(x => x.id === uiCh) || CH[0];
  let html = '<h1>作戦を選ぶ</h1><div class="tabs chtabs">' + CH.map(x => '<button data-ch="' + x.id + '" class="' + (x.id === c.id ? 'on' : '') + (x.soon || !chOpen(x) ? ' soon' : '') + '">' + esc(x.no) + (x.stages.length && x.stages.every(cleared) ? '<small> ✓</small>' : x.soon || !chOpen(x) ? '<small> 🔒</small>' : '') + '</button>').join('') + '</div>';
  if (c.soon) html += '<div class="soonbox"><small>' + esc(c.no) + '</small><b>' + esc(c.title) + '</b><p>準備中</p></div>';
  else if (!chOpen(c)) html += '<div class="soonbox"><small>' + esc(c.no) + '（エクストラ）</small><b>' + esc(c.title) + '</b><p>' + esc([].concat(c.unlockBy).length > 1 ? chOf([].concat(c.unlockBy)[0]).no + 'をすべて' : stById(c.unlockBy).name + '「' + stById(c.unlockBy).sub + '」を') + 'クリアすると解放</p></div>';
  else {
    html += '<div class="chh"><div><small>' + esc(c.no) + '</small><b>' + esc(c.title) + '</b></div><button class="chip" id="story">📡 通信</button></div><div class="slist">';
    for (const id of c.stages) {
      const st = stById(id), rw = [];
      html += '<button class="scard' + (cleared(id) ? ' clear' : '') + (id === nx ? ' next' : '') + '" data-st="' + id + '">' +
        '<span class="sno">' + stageNo(st) + '</span>' +
        '<span class="sm"><b>' + esc(st.sub) + '</b><span class="sg">' + goalChip(st) + '</span></span>' +
        '<span class="sr">' + (id === nx ? '<i class="nx">▶ 次</i>' : '') + (cleared(id) ? '<i class="ok">✓ クリア</i>' : '') + (clearedH(id) ? '<i class="hd">🔥 高難度</i>' : '') + rw.map(u => '<i class="rw' + (isOpen(u.id) ? ' got' : '') + '">' + (isOpen(u.id) ? '' : '🎁') + WEAPONS[u.id].icon + '</i>').join('') + '</span></button>';
    }
    html += '</div>';
  }
  // 進化パーツの一覧：解禁済みか、どうすれば解禁できるか
  html += '<details class="more"><summary>🧬 進化パーツ（' + UNLOCKS.filter(u => isOpen(u.id)).length + '/' + UNLOCKS.length + '）</summary>' +
    '<div class="dim" style="margin:4px 0 6px">' + esc(stById(RD.FEATURES.evolve).name) + 'から、進化元の武器を使って作戦をクリアすると解禁。持ち込みは' + esc(stById(RD.FEATURES.loadout).name) + 'から</div>' +
    UNLOCKS.map(u => '<div class="reward' + (isOpen(u.id) ? ' got' : '') + '">' + (isOpen(u.id) ? '✅ ' : '🔒 ') + WEAPONS[u.id].icon + esc(WEAPONS[u.id].name) + (isOpen(u.id) ? '' : '：' + esc(u.cond)) + '</div>').join('') + '</details>' +
    '<div class="btns"><button class="ghost" id="toTitle">← タイトル</button></div>';
  showOv(html);
  $('ovCard').querySelectorAll('[data-st]').forEach(b => b.onclick = () => openStage(b.dataset.st));
  $('ovCard').querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { uiCh = b.dataset.ch; stageSelect(); });
  if ($('story')) $('story').onclick = () => chapterCard(c, c.stages.every(cleared) && c.outro ? 'outro' : 'intro', stageSelect);
  $('toTitle').onclick = titleScreen;
}
// 作戦の詳細：説明・出現する敵・報酬・持ち込みを1枚にまとめ、ここから出撃する
function stageDetail(stId) {
  curStage = stId;
  const st = stById(stId), open = UNLOCKS.map(u => u.id).filter(isOpen), lockedEvo = open.length && !allowOf(stId).loadout;
  const SLOTS = CFG.loadoutSlots + (allowOf(stId).slot3 ? 1 : 0);
  SAVE.loadout = (SAVE.loadout || []).filter(id => open.includes(id)).slice(0, SLOTS);
  const A = allowOf(st.id), rw = A.evolve && !st.special ? UNLOCKS.filter(u => !isOpen(u.id) && RD.FEATURES[u.base] && A[u.base]).filter((u, i, arr) => arr.findIndex(x => x.base === u.base) === i) : [], c = SAVE.clear && SAVE.clear[st.id];
  showOv('<div class="sdh"><span class="sno">' + stageNo(st) + '</span><div><span class="dim">' + esc(st.special ? (st.custom ? 'ステージ作成' : 'エクストラ') : chOf(st.id).no + '「' + chOf(st.id).title + '」　' + st.name) + '</span><h1>' + esc(st.sub) + '</h1></div>' + (c ? '<i class="ok">✓ クリア</i>' : '') + '</div>' +
    (SPS.includes(st.id) && SAVE.spBest && SAVE.spBest[(curHard ? 'H' : '') + st.id] ? '<div class="goalbox">🏅 自己ベスト' + (curHard ? '（高難度）' : '') + '　' + spRecHTML(st.id, {}, curHard) + '</div>' : '') +
    (st.brief ? commHTML(st.brief) : '') +
    (st.id === 'endless' ? endlessRecHTML() : '') +
    (allClear() && !st.special ? '<div class="tabs diff"><button data-hard="0" class="' + (curHard ? '' : 'on') + '">通常' + (cleared(st.id) ? '<small> ✓</small>' : '') + '</button><button data-hard="1" class="' + (curHard ? 'on hard' : '') + '">🔥 高難度' + (clearedH(st.id) ? '<small> ✓</small>' : '') + '</button></div>' +
      (curHard ? '<div class="dim" style="margin:-2px 0 4px">敵の数 ×' + RD.HARD.count + '・硬さ ×' + RD.HARD.hp + '・攻撃 ×' + RD.HARD.dmg + '・敵拠点 ×' + RD.HARD.ebase + '・ボス ×' + RD.HARD.boss + '。目標ポイント ×' + RD.HARD.goal + '。開始ポイントと稼ぎは通常と同じ</div>' : '') : '') +
    '<div class="goalbox">🎯 ' + esc(goalText(curHard && allClear() && !st.special ? RD.hardStage(st) : st)) + '</div>' +
    '<p>' + esc(st.intro) + '</p>' + newHTML(st.id) +
    '<div class="facts"><span>🛣 経路 <b>' + st.paths.length + '</b></span><span>🏭 敵拠点 <b>' + (st.ebases || []).length + '</b></span>' + ((st.outposts || []).length ? '<span>🚩 陣地 <b>' + st.outposts.length + '</b></span>' : '') + '<span>⭐ 開始 <b>' + st.startPoints + '</b></span></div>' +
    '<div class="sec">出現する敵</div><div class="etags">' + stageEnemies(st).map(n => '<span>' + esc(n) + '</span>').join('') + '</div>' +
    (rw.length ? '<div class="sec">🧬 進化パーツ <span class="dim">使った武器でクリアすると解禁</span></div><div class="evoh">' + rw.map(u => '<span>' + WEAPONS[u.base].icon + esc(WEAPONS[u.base].name) + ' → ' + WEAPONS[u.id].icon + esc(WEAPONS[u.id].name) + '</span>').join('') + '</div>' : '') +
    (open.length && allowOf(st.id).loadout ? '<div class="sec">持ち込む進化パーツ <span class="dim">' + SAVE.loadout.length + '/' + SLOTS + '　建造画面で選べるようになる</span></div><div class="list">' + open.map(id => { const w = WEAPONS[id], on = SAVE.loadout.includes(id); return '<button class="item' + (on ? ' on' : '') + '" data-lo="' + id + '"><div class="l1"><span class="chk">' + (on ? '✓' : '') + '</span><b>' + w.icon + ' ' + esc(w.name) + '</b><span class="sp"></span><span class="cost">⭐' + w.cost + '</span></div><div class="wst">' + wStats(w) + '</div><div class="l2"><span>' + esc(w.desc) + '</span></div></button>'; }).join('') + '</div>' : '') +
    (lockedEvo ? '<div class="dim" style="margin-top:8px">🧬 進化パーツの持ち込みは ' + esc(stById(RD.FEATURES.loadout).name) + ' から（コアの解析待ち）</div>' : '') +
    '<div class="btns sticky"><button class="ghost" id="sdBack">← 戻る</button><button class="primary big" id="sdGo">▶ 出撃</button></div>');
  $('ovCard').querySelectorAll('[data-lo]').forEach(b => b.onclick = () => {
    const id = b.dataset.lo, i = SAVE.loadout.indexOf(id);
    if (i >= 0) SAVE.loadout.splice(i, 1); else if (SAVE.loadout.length < SLOTS) SAVE.loadout.push(id); else { SAVE.loadout.shift(); SAVE.loadout.push(id); }
    saveNow(); const y = $('ovCard').scrollTop; stageDetail(stId); $('ovCard').scrollTop = y;
  });
  $('sdBack').onclick = () => { if (st.custom) creatorScreen(); else if (st.special) titleScreen(); else { uiCh = chOf(stId).id; stageSelect(); } }; $('sdGo').onclick = () => startGame(stId);
  $('ovCard').querySelectorAll('[data-hard]').forEach(b => b.onclick = () => { curHard = b.dataset.hard === '1'; const y = $('ovCard').scrollTop; stageDetail(stId); $('ovCard').scrollTop = y; });
}
function startGame(stId) {
  if (stId) curStage = stId;
  exitPilot();
  clearViews(); for (const f of fxs) scene.remove(f.m); fxs.length = 0;
  S = newState(curStage, { hard: curHard && allClear() && !stById(curStage).special, allow: allowOf(curStage), loadout: (SAVE.loadout || []).filter(isOpen) }); window.RD_S = S; runSeenE = new Set();
  setMapDims(S.st); buildMap(S.st, S.paths);
  ZOOM_START = (S.st.view && S.st.view.zoom) || 1; ZOOM_MAX = Math.max(3, ZOOM_START * 1.6);
  mode = 'play'; paused = false; sel = null; uiBody = null; setMenu(false); cam = oCam;
  document.body.classList.toggle('darkst', !!S.st.dark);
  hemi.intensity = S.st.dark ? .55 : 1.45; sun.intensity = S.st.dark ? .6 : 1.7; scene.background.setHex(S.st.dark ? 0x02030a : 0x050a1c);
  for (const el of rosterEls.values()) el.remove(); rosterEls.clear(); setRoster(false); hudCache.infoKey = null;
  hideOv(); updInfo(); fit(); resetView();
  AU.init(); AU.bgmStart(!!S.st.wide); combo.times = []; combo.n = 0; combo.best = 0; parts.length = 0;
  banner((S.st.hard ? '🔥高難度　' : '') + S.st.name + '「' + S.st.sub + '」', goalText(S.st), 'start', 2.6);
  for (const f of newFeatures(S.st.id)) { const [i, n] = featLine(f); toast('NEW ' + i + n + ' が使えるようになった', 'good'); }
  toast('ボディ ' + S.bodies.length + '種を確保。開始ポイント ' + S.pts + (S.loadout.length ? '。持ち込み：' + S.loadout.map(id => WEAPONS[id].name).join('・') : ''));
}
function endGame() {
  mode = 'over'; closeBuild(); sel = null;
  if (S.st.special) return specialEnd();
  const wasEx = exDone();
  const newly = checkUnlocks(S, SAVE);
  const win = S.over === 'win', g = S.st.goal, fell = S.baseHP <= 0;
  const wasAll = allClear();
  const spNew = win && SPS.includes(S.st.id) ? spRecord(S) : null;
  if (win) { SAVE.clear = SAVE.clear || {}; SAVE.clear[S.st.id] = SAVE.clear[S.st.id] || { t: Math.round(S.t), hp: Math.ceil(S.baseHP) }; if (S.st.hard) { SAVE.clearH = SAVE.clearH || {}; SAVE.clearH[S.st.id] = { t: Math.round(S.t) }; } }
  const allNow = !wasAll && allClear();
  const exNow = !wasEx && exDone();
  saveNow();
  const head = win ? (g === 'points' ? '資源確保' : g === 'bases' ? '敵拠点制圧' : g === 'conquer' ? '全域制圧' : g === 'boss' ? (S.st.bossName || '模倣機') + '撃破' : g === 'clear' ? '殲滅完了' : g === 'escort' ? '護衛成功' : '防衛成功') : S.loseWhy ? '作戦失敗' : (fell ? '拠点陥落' : '作戦失敗');
  const msg = win ? (g === 'points' ? fmtT(S.t) + ' でポイント目標を達成した' : g === 'bases' ? fmtT(S.t) + ' で敵拠点をすべて破壊した' : g === 'conquer' ? fmtT(S.t) + ' で敵拠点と陣地をすべて制圧した' : g === 'boss' ? fmtT(S.t) + ' で' + (S.st.bossName || '模倣機') + 'を撃破した' : g === 'escort' ? fmtT(S.t) + ' で補給車が目的地に着いた' : g === 'clear' ? fmtT(S.t) + ' で敵をすべて倒した' : (S.st.holdWhy ? S.st.holdWhy.replace('守る', '守り抜いた') : '時間まで拠点を守り抜いた'))
    : (fell ? fmtT(S.t) + ' 経過時点で拠点が破壊された' : S.loseWhy ? fmtT(S.t) + ' ' + S.loseWhy : '時間切れ。目標を達成できなかった');
  const oi = FULL.indexOf(S.st.id), next = win && oi >= 0 && FULL[oi + 1] ? stById(FULL[oi + 1]) : null, ch = chOf(S.st.id);
  const exOpen = win && CH.find(c => c.unlockBy === S.st.id && !seen(c.id + 'u'));
  if (exOpen) markSeen(exOpen.id + 'u');
  const chDone = win && ch.outro && ch.stages.every(cleared) && !seen(ch.id + 'o');
  addStats(S); saveNow();
  const toEnding = win && S.st.id === ORDER[ORDER.length - 1] && !seen('ending');
  const tile = (icon, v, label) => '<div class="tile"><span>' + icon + '</span><b>' + v + '</b><small>' + label + '</small></div>';
  showOv(
    '<div class="rhead ' + (win ? 'win' : 'lose') + '"><small>' + (S.st.hard ? '🔥 HARD　' : '') + (win ? 'MISSION COMPLETE' : 'MISSION FAILED') + '</small><h1>' + head + '</h1><p>' + esc(S.st.name) + '「' + esc(S.st.sub) + '」　' + msg + '</p></div>' +
    (win && S.st.win ? commHTML([S.st.win]) : '') +
    '<div class="tiles">' + tile('💥', S.kills, '撃破') + tile('🏠', Math.ceil(S.baseHP) + '<small>/' + CFG.baseHP + '</small>', '残り拠点HP') +
    (g === 'points' ? tile('⭐', S.pts + '<small>/' + S.st.goalPts + '</small>', '所持ポイント') : S.ebases.length ? tile('🏭', S.ebKills + '<small>/' + S.ebases.length + '</small>', '敵拠点破壊') : tile('🔥', combo.best >= 8 ? '×' + combo.best : '-', '最大連続撃破')) + '</div>' +
    (next && newFeatures(next.id).length ? '<div class="goal">🔓 次の作戦から使える：' + newFeatures(next.id).map(f => featLine(f).slice(0, 2).join('')).map(esc).join('・') + '</div>' : '') +
    (exOpen ? '<div class="goal big">🔓 <b>' + esc(exOpen.no + '「' + exOpen.title + '」') + '</b>（エクストラ）が解放された<br><span class="dim">作戦一覧から選べる</span></div>' : '') +
    (win && S.st.id === 'y4' && !seen('infBody') && (markSeen('infBody'), true) ? '<div class="goal big">🛸 新しいボディ <b>インフィニット</b> が解禁された<br><span class="dim">高額機体の候補に出るようになる。HP100・最速・威力と連射+60%</span></div>' : '') +
    (spNew ? '<div class="goal big">🏅 記録' + (spNew.any ? '更新' : '') + '<br>' + spRecHTML(S.st.id, spNew, !!S.st.hard) + '</div>' : '') +
    (exNow ? '<div class="goal big">🏆 第5章クリア<br>♾ <b>エンドレス</b> と 🛠 <b>ステージ作成</b> が解放された<br><span class="dim">タイトル画面から選べる</span></div>' : '') +
    (allNow ? '<div class="goal big">🏆 全作戦クリア<br>☄ <b>試作型ノヴァ</b>（戦場全体を焼く試作兵器）と <b>🔥 高難度</b> が解禁された<br><span class="dim">作戦の画面で高難度を選べる。ノヴァは建造画面の武器に出る</span></div>' : '') +
    (newly.length ? '<div class="goal">🎁 解禁：' + newly.map(id => WEAPONS[id].icon + esc(WEAPONS[id].name)).join('・') + '<br><span class="dim">作戦の画面で持ち込める</span></div>' : '') +
    '<details class="more"><summary>くわしい記録</summary><div class="res">' +
    (combo.best >= 8 ? '<span>最大連続撃破</span><b>×' + combo.best + '</b>' : '') +
    (S.st.waves.some(w => w[1] === 'boss') ? '<span>模倣機（ボス）</span><b>' + (S.bossKilled ? '撃破' : '未撃破') + '</b>' : '') +
    '<span>建造したロボット / 撃破された</span><b>' + S.built + ' / ' + S.lost + '</b>' +
    '<span>自爆</span><b>' + S.bombs + '</b>' +
    '<span>誤射ダメージ / 誤射で撃破</span><b>' + Math.round(S.ffDmg) + ' / ' + S.ffKills + '</b>' +
    '<span>獲得 / 使ったポイント</span><b>' + S.earned + ' / ' + S.spent + '</b>' +
    '<span>拠点に取り付いた敵 / 被ダメージ</span><b>' + S.leaked + ' / ' + Math.round(S.baseDmg) + '</b></div></details>' +
    '<div class="btns col">' + (toEnding && !chDone ? '<button class="primary big" id="toEnd">🎬 エンディングへ</button>' : '') + (chDone ? '<button class="primary big" id="nextSt">📡 通信を受信（' + esc(ch.no) + ' 完了）</button>' : next ? '<button class="primary big" id="nextSt">次の作戦へ ▶ ' + esc(next.sub) + '</button>' : '') +
    '<div class="btns"><button class="ghost" id="toSel">作戦選択</button><button class="' + (next || chDone ? 'ghost' : 'primary') + '" id="again">もう一度<small>（ボディ再抽選）</small></button></div></div>');
  $('again').onclick = () => startGame(curStage); if ($('toEnd')) $('toEnd').onclick = () => showEnding(titleScreen);
  if (chDone) $('nextSt').onclick = () => chapterCard(ch, 'outro', () => { if (toEnding) showEnding(titleScreen); else if (next) openStage(next.id); else { const ci = CH.indexOf(ch); uiCh = (CH[ci + 1] || ch).id; stageSelect(); } });
  else if (next) $('nextSt').onclick = () => openStage(next.id);
  $('toSel').onclick = () => { uiCh = ch.id; stageSelect(); };
}
// ---------- スペシャルの記録：作戦ごと（高難度は別）に、最速クリア・残り拠点HP・撃破数の最高を残す ----------
function spRecord(S) {
  const k = (S.st.hard ? 'H' : '') + S.st.id, B = SAVE.spBest = SAVE.spBest || {}, o = B[k], n = { t: S.t, hp: Math.ceil(S.baseHP), kills: S.kills }, nb = {};
  if (!o) { B[k] = n; return { first: true, any: false }; }
  if (S.st.goal !== 'time' && n.t < o.t) { o.t = n.t; nb.t = true; }
  if (n.hp > o.hp) { o.hp = n.hp; nb.hp = true; }
  if (n.kills > o.kills) { o.kills = n.kills; nb.kills = true; }
  nb.any = nb.t || nb.hp || nb.kills; return nb;
}
function spRecHTML(id, nb, hard) {
  const st = stById(id), b = (SAVE.spBest || {})[(hard ? 'H' : '') + id];
  if (!b) return '';
  return (st.goal !== 'time' ? '⏱ ' + fmtT(b.t) + (nb.t ? '🆕' : '') + '　' : '') + '🏠 ' + b.hp + (nb.hp ? '🆕' : '') + '　💥 ' + b.kills + (nb.kills ? '🆕' : '');
}

// ---------- エンドレス・ステージ作成の結果 ----------
// エンドレスの記録：項目ごとの最高記録と、生存時間の上位5回
function endlessRecHTML(cur, noBest) {
  const E = SAVE.endless; if (!E || !E.runs.length) return '<div class="dim" style="margin:4px 0">まだ記録はない</div>';
  const b = E.best;
  return (noBest ? '' : '<div class="tiles">' + [['⏱', fmtT(b.t), '最長生存'], ['💥', b.kills, '最多撃破'], ['👹', b.bosses, '最多ボス撃破']].map(([i, v, l]) => '<div class="tile"><span>' + i + '</span><b>' + v + '</b><small>' + l + '</small></div>').join('') + '</div>') +
    '<div class="sec">生存時間の上位</div><div class="res">' + E.runs.map((r, k) => '<span>' + (k + 1) + '. ' + esc(r.d) + (r === cur ? ' 🆕' : '') + '</span><b>' + fmtT(r.t) + '　💥' + r.kills + '　👹' + r.bosses + '</b>').join('') + '</div>';
}
function specialEnd() {
  const win = S.over === 'win', st = S.st;
  addStats(S);
  let html, rec = null, nb = {};
  if (st.id === 'endless') {
    const E = SAVE.endless = SAVE.endless || { best: { t: 0, kills: 0, bosses: 0 }, runs: [] }, d = new Date();
    rec = { t: Math.round(S.t), kills: S.kills, bosses: S.bossKills || 0, d: (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') };
    for (const k of ['t', 'kills', 'bosses']) if (rec[k] > E.best[k]) { E.best[k] = rec[k]; nb[k] = true; }
    E.runs.push(rec); E.runs.sort((a, b) => b.t - a.t); E.runs = E.runs.slice(0, 5);
    const nbAny = nb.t || nb.kills || nb.bosses;
    html = '<div class="rhead ' + (nbAny ? 'win' : 'lose') + '"><small>ENDLESS</small><h1>' + (nbAny ? '新記録' : '記録') + '</h1><p>' + fmtT(S.t) + ' 持ちこたえた</p></div>' +
      '<div class="tiles"><div class="tile"><span>⏱</span><b>' + fmtT(rec.t) + '</b><small>生存時間' + (nb.t ? ' 🆕' : '') + '</small></div><div class="tile"><span>💥</span><b>' + rec.kills + '</b><small>撃破' + (nb.kills ? ' 🆕' : '') + '</small></div><div class="tile"><span>👹</span><b>' + rec.bosses + '</b><small>ボス撃破' + (nb.bosses ? ' 🆕' : '') + '</small></div></div>' +
      endlessRecHTML(rec, true);
  } else {
    const g = st.goal;
    html = '<div class="rhead ' + (win ? 'win' : 'lose') + '"><small>MY STAGE</small><h1>' + (win ? 'クリア' : '失敗') + '</h1><p>' + esc(st.sub) + '　' + fmtT(S.t) + (win ? '' : S.loseWhy ? ' ' + esc(S.loseWhy) : S.baseHP <= 0 ? ' 拠点が破壊された' : ' 時間切れ') + '</p></div>' +
      '<div class="tiles"><div class="tile"><span>💥</span><b>' + S.kills + '</b><small>撃破</small></div><div class="tile"><span>🏠</span><b>' + Math.ceil(S.baseHP) + '<small>/' + CFG.baseHP + '</small></b><small>残り拠点HP</small></div><div class="tile"><span>' + (g === 'points' ? '⭐' : '🔥') + '</span><b>' + (g === 'points' ? S.pts : combo.best >= 8 ? '×' + combo.best : '-') + '</b><small>' + (g === 'points' ? '所持ポイント' : '最大連続撃破') + '</small></div></div>';
  }
  saveNow();
  showOv(html + '<div class="btns col"><div class="btns"><button class="ghost" id="spBack">' + (st.custom ? 'ステージ作成へ' : 'タイトル') + '</button><button class="primary" id="again">もう一度<small>（ボディ再抽選）</small></button></div></div>');
  $('again').onclick = () => startGame(st.id); $('spBack').onclick = st.custom ? creatorScreen : titleScreen;
}
// ---------- ステージ作成：既存のマップを選び、開始ポイント・敵・クリア条件・制限時間を決める。3つまで保存 ----------
const CR_SLOTS = 3;
const GOAL_NAME = { time: '⏱ 時間まで守る', points: '⭐ ポイントを貯める', clear: '👾 全滅させる', boss: '👹 模倣機を倒す', omega: '☠ OMEGAを倒す', bases: '🏭 敵拠点を壊す', escort: '🚚 補給車を護衛' };
const AMOUNT_NAME = { few: '少なめ', normal: 'ふつう', many: '多い', horde: '大群' };
const crMapName = id => { const b = STAGES.find(x => x.id === id); return b ? b.name + '「' + b.sub + '」' : '?'; };
function crDefault() {
  const b = STAGES[0];
  return { title: 'マイステージ', map: b.id, goal: 'time', time: 300, start: 400, amount: 'normal', enemies: [...new Set(b.waves.map(w => w[1]))].filter(t => RD.ETAB[t]), goalPts: 2000, bossN: 1 };
}
function creatorScreen() {
  mode = 'select'; setMenu(true);
  const L = SAVE.custom = (SAVE.custom || []).slice(0, CR_SLOTS);
  let html = '<h1>🛠 ステージ作成</h1><p class="dim">既存の作戦のマップを使って、開始ポイント・敵・クリア条件・制限時間を決めて遊べる。' + CR_SLOTS + 'つまで保存できる。</p><div class="slist">';
  for (let i = 0; i < CR_SLOTS; i++) {
    const c = L[i];
    html += c ? '<div class="crslot"><div><b>' + esc(c.title) + '</b><span class="dim">' + esc(crMapName(c.map)) + '・' + GOAL_NAME[c.goal] + '・' + fmtT(c.time) + '・敵' + AMOUNT_NAME[c.amount] + '</span></div>' +
      '<div class="btns"><button class="ghost" data-del="' + i + '">🗑</button><button class="ghost" data-ed="' + i + '">✏ 編集</button><button class="primary" data-play="' + i + '">▶ 遊ぶ</button></div></div>'
      : '<button class="crslot empty" data-new="' + i + '">＋ 新しく作る<small>（枠' + (i + 1) + '）</small></button>';
  }
  html += '</div><div class="btns"><button class="ghost" id="toTitle">← タイトル</button></div>';
  showOv(html);
  const q = sel => $('ovCard').querySelectorAll(sel);
  q('[data-new]').forEach(b => b.onclick = () => creatorEdit(+b.dataset.new, crDefault()));
  q('[data-ed]').forEach(b => b.onclick = () => creatorEdit(+b.dataset.ed, JSON.parse(JSON.stringify(L[+b.dataset.ed]))));
  q('[data-play]').forEach(b => b.onclick = () => crPlay(L[+b.dataset.play]));
  q('[data-del]').forEach(b => b.onclick = () => { if (b.dataset.sure) { L[+b.dataset.del] = null; saveNow(); creatorScreen(); } else { b.dataset.sure = 1; b.textContent = '本当に削除'; } });
  $('toTitle').onclick = titleScreen;
}
function crPlay(cfg) { RD.setCustom(cfg); curHard = false; stageDetail('custom'); }
function creatorEdit(i, c) {
  const base = STAGES.find(x => x.id === c.map) || STAGES[0], goals = RD.customGoals(base);
  if (!goals.includes(c.goal)) c.goal = 'time';
  const chips = (key, opts, fmt) => '<div class="chipsel">' + opts.map(v => '<button data-k="' + key + '" data-v="' + v + '" class="' + (String(c[key]) === String(v) ? 'on' : '') + '">' + fmt(v) + '</button>').join('') + '</div>';
  const enemyKeys = Object.keys(RD.ETAB).filter(t => ENEMIES[t] && ENEMIES[t].desc);
  const html = '<h1>🛠 ステージ作成 <small class="dim">枠' + (i + 1) + '</small></h1><div class="crf">' +
    '<label>名前</label><input id="crTitle" maxlength="16" value="' + esc(c.title) + '">' +
    '<label>マップ</label><select id="crMap">' + FULL.map(id => '<option value="' + id + '"' + (id === c.map ? ' selected' : '') + '>' + esc(crMapName(id)) + '</option>').join('') + '</select>' +
    '<span class="dim">🛣 経路 ' + base.paths.length + '・🏭 敵拠点 ' + (base.ebases || []).length + '・🚩 陣地 ' + (base.outposts || []).length + (base.convoy ? '・🚚 補給車の道あり' : '') + (base.dark ? '・暗い' : '') + '</span>' +
    '<label>クリア条件</label>' + chips('goal', goals, v => GOAL_NAME[v]) +
    (c.goal === 'boss' ? '<label>模倣機の数</label>' + chips('bossN', [1, 2, 3], v => v + '機') : '') +
    (c.goal === 'points' ? '<label>目標ポイント</label>' + chips('goalPts', [1000, 2000, 3000, 5000], v => '⭐' + v) : '') +
    '<label>制限時間</label>' + chips('time', [180, 300, 420, 600, 900], v => v / 60 + '分') +
    '<label>開始ポイント</label>' + chips('start', [200, 400, 600, 900, 1200], v => '⭐' + v) +
    '<label>敵の量</label>' + chips('amount', Object.keys(AMOUNT_NAME), v => AMOUNT_NAME[v]) +
    '<label>出てくる敵 <span class="dim">' + c.enemies.length + '種</span></label><div class="chipsel">' + enemyKeys.map(t => '<button data-en="' + t + '" class="' + (c.enemies.includes(t) ? 'on' : '') + '">' + esc(ENEMIES[t].name) + '</button>').join('') + '</div>' +
    '</div><div class="btns sticky"><button class="ghost" id="crBack">← 戻る</button><button class="ghost" id="crSave">保存</button><button class="primary" id="crGo">保存して遊ぶ</button></div>';
  const y = $('ovCard').scrollTop; showOv(html); $('ovCard').scrollTop = y;
  const redraw = () => { c.title = $('crTitle').value.trim() || 'マイステージ'; const yy = $('ovCard').scrollTop; creatorEdit(i, c); $('ovCard').scrollTop = yy; };
  $('ovCard').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const v = b.dataset.v; c[b.dataset.k] = isNaN(+v) ? v : +v; redraw(); });
  $('ovCard').querySelectorAll('[data-en]').forEach(b => b.onclick = () => { const t = b.dataset.en, k = c.enemies.indexOf(t); if (k >= 0) { if (c.enemies.length > 1) c.enemies.splice(k, 1); } else c.enemies.push(t); redraw(); });
  $('crMap').onchange = () => { c.map = $('crMap').value; const b = STAGES.find(x => x.id === c.map); c.enemies = [...new Set(b.waves.map(w => w[1]))].filter(t => RD.ETAB[t] && ENEMIES[t].desc); if (!c.enemies.length) c.enemies = ['normal']; redraw(); };
  const save = () => { c.title = $('crTitle').value.trim() || 'マイステージ'; SAVE.custom = SAVE.custom || []; SAVE.custom[i] = c; saveNow(); };
  $('crBack').onclick = creatorScreen; $('crSave').onclick = () => { save(); creatorScreen(); }; $('crGo').onclick = () => { save(); crPlay(c); };
}
// ---------- 設定（音量・揺れ・数字表示）：保存キーは robodef_settings ----------
// ---------- 数値の表示（図鑑・建造画面） ----------
// 武器：威力・秒間火力・射程・範囲・誤射の有無
const fmtN = v => Math.round(v * 10) / 10;
function wStats(w) {
  const o = [];
  if (w.type === 'gun') {
    o.push(['💥威力', w.pellets > 1 ? w.dmg + '×' + w.pellets + '発' : w.dmg], ['📈秒間' + (w.pellets > 1 ? '最大' : ''), Math.round(w.dmg * w.pellets / w.cd)], ['🎯射程', w.range]);
    if (w.blast) o.push(['💫爆風', w.blast]); else if (w.splash) o.push(['💫炸裂', w.splash.r]);
    if (w.chain) o.push(['⚡連鎖', w.chain.n + '体']);
  } else if (w.type === 'beam') o.push(['💥威力', '毎秒' + w.dps + (w.beams ? '×' + w.beams + '本' : '')], ['📈秒間', w.dps * (w.beams || 1)], ['🎯射程', w.range]);
  else if (w.type === 'bomb') o.push(['💥威力', w.dmg], ['🎯発動', w.trigger], ['💫爆風', w.radius]);
  else if (w.type === 'nova') o.push(['💥威力', w.dmg], ['🎯射程', '全域'], ['⏱間隔', w.cd + '秒']);
  return o.map(([k, v]) => '<span>' + k + ' <b>' + v + '</b></span>').join('') + (w.ff ? '<span class="ff">⚠誤射あり</span>' : '<span class="noff">誤射なし</span>');
}
// 敵：HP・速度・射程・攻撃。速度は全敵共通の倍率を掛けた実際の値（ボディの👟と同じ単位）
function eStats(k) {
  const e = ENEMIES[k], atk = [], rg = [];
  if (e.range && e.dmg) { atk.push('射撃 ' + e.dmg); rg.push(e.range); }
  if (e.dash) { atk.push('体当たり ' + e.dash.dmg); rg.push(e.dash.sense); }
  if (e.kamikaze) { atk.push('自爆 ' + e.kamikaze.dmg); rg.push(e.kamikaze.sense); }
  if (e.mine) { atk.push('爆発 ' + e.mine.dmg); rg.push(e.mine.trigger); }
  if (e.artillery) { atk.push('拠点を砲撃 ' + e.artillery.dmg); rg.push(e.artillery.range); }
  if (e.weapons) for (const id of e.weapons) { const w = RD.EW[id] || WEAPONS[id]; atk.push(w.icon + w.name + ' ' + (w.pellets > 1 ? w.dmg + '×' + w.pellets : w.dmg)); rg.push(w.range); }
  if (e.abyss) { atk.push('弾幕 ' + RD.ABYSS.dmg + '（ロボット・補給車）／拠点へは ' + fmtN(RD.ABYSS.dmg * RD.ABYSS.homeMul)); rg.push('遠距離（約' + RD.ABYSS.hover + '）'); }
  if (e.heal) atk.push('周りを毎秒 ' + e.heal.hps + ' 回復（範囲 ' + e.heal.range + '）');
  if (e.aura) atk.push('周りの敵の被ダメージ半減（範囲 ' + e.aura.range + '）');
  if (e.baseDps) atk.push('拠点へ毎秒 ' + e.baseDps);
  return '<span class="zs">❤HP ' + e.hp + (e.boss ? '（作戦で変わる）' : '') + ' ・ 👟速度 ' + fmtN(e.speed * CFG.enemySpeedMul) + ' ・ 🎯射程 ' + (rg.length ? (rg.every(x => typeof x === 'number') ? Math.max(...rg) : rg[rg.length - 1]) : '接触') + ' ・ ⭐' + e.pts + (e.inst ? ' ・ 群体' : '') + (e.fly ? ' ・ 飛行' : '') + '</span>' +
    (atk.length ? '<span class="zs">⚔ ' + atk.join(' ／ ') + '</span>' : '');
}

// ---------- 図鑑・記録・エンディング ----------
function settingsScreen(back) {
  const row = (label, html) => '<div class="setrow"><span>' + label + '</span>' + html + '</div>';
  showOv('<h1>設定</h1><div class="sets">' +
    row('🎵 BGM', '<input type="range" min="0" max="100" step="5" id="stBgm" value="' + Math.round(SET.bgm * 100) + '"><b id="stBgmV">' + Math.round(SET.bgm * 100) + '</b>') +
    row('🔊 効果音', '<input type="range" min="0" max="100" step="5" id="stSe" value="' + Math.round(SET.se * 100) + '"><b id="stSeV">' + Math.round(SET.se * 100) + '</b>') +
    row('📳 画面の揺れ', '<button class="chip' + (SET.shake ? ' on' : '') + '" id="stShake">' + (SET.shake ? 'あり' : 'なし') + '</button>') +
    row('💬 ポイントの数字', '<button class="chip' + (SET.nums ? ' on' : '') + '" id="stNums">' + (SET.nums ? '表示する' : '表示しない') + '</button>') +
    '</div><div class="sec">データ</div><div class="pmenu">' +
    '<button id="stTut">初めての案内をもう一度出す</button>' +
    '<button id="stAll">' + (SAVE.allOpen ? '✅ すべて解禁済み（確認用）' : 'すべての武器と機能を解禁する（確認用）') + '</button>' +
    '<button id="stReset" class="danger">保存データをすべて消す</button></div>' +
    '<div class="btns"><button class="primary" id="stOk">戻る</button></div>');
  const sl = (id, key) => { $(id).oninput = e => { SET[key] = +e.target.value / 100; $(id + 'V').textContent = e.target.value; saveSet(); AU.init(); AU.setVol(SET.bgm, SET.se); if (key === 'se') AU.S.ui(); }; };
  sl('stBgm', 'bgm'); sl('stSe', 'se');
  $('stShake').onclick = () => { SET.shake = !SET.shake; saveSet(); settingsScreen(back); };
  $('stNums').onclick = () => { SET.nums = !SET.nums; saveSet(); settingsScreen(back); };
  $('stAll').onclick = () => { for (const u of UNLOCKS) SAVE.unlocked[u.id] = true; SAVE.allOpen = true; saveNow(); settingsScreen(back); };
  $('stTut').onclick = () => { SAVE.tut = {}; SAVE.seenE = {}; saveNow(); toast('案内をもう一度出します', 'good'); };
  $('stReset').onclick = () => {
    const b = $('stReset');
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = '本当に消す（元に戻せません）'; return; }
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    SAVE = { unlocked: {}, swarmKills: 0, loadout: [] }; uiCh = null; curHard = false; toast('保存データを消しました', 'warn'); titleScreen();
  };
  $('stOk').onclick = back;
}
// 図鑑：敵（出会ったものだけ）・武器・ボディ
let zukanTab = 'enemy';
function zukanScreen(back) {
  const tabs = [['enemy', '👾 敵'], ['weapon', '🔧 武器'], ['body', '🤖 ボディ']];
  let body = '';
  if (zukanTab === 'enemy') {
    const list = Object.keys(ENEMIES).filter(k => ENEMIES[k].desc);
    const seenN = list.filter(k => SAVE.seenE && SAVE.seenE[k]).length;
    body = '<div class="dim">出会った敵 ' + seenN + '/' + list.length + '　（高難度では HP' + RD.HARD.hp + '倍・攻撃' + RD.HARD.dmg + '倍）</div><div class="zlist">' + list.map(k => {
      const e = ENEMIES[k], ok = SAVE.seenE && SAVE.seenE[k];
      return '<div class="zi' + (ok ? '' : ' unk') + (e.boss ? ' boss' : '') + '"><b>' + (ok ? esc(e.name) : '？？？') + '</b>' + (ok ? eStats(k) + '<span>' + esc(e.desc) + '</span>' : '<span>まだ出会っていない</span>') + '</div>';
    }).join('') + '</div>';
  } else if (zukanTab === 'weapon') {
    const base = Object.keys(WEAPONS).filter(k => !WEAPONS[k].evo && !WEAPONS[k].special);
    const evoOf = b => UNLOCKS.filter(u => u.base === b);
    body = '<div class="dim">進化パーツ ' + UNLOCKS.filter(u => isOpen(u.id)).length + '/' + UNLOCKS.length + '　（進化元の武器を使って作戦をクリアすると解禁）</div><div class="zlist">' + base.map(b => {
      const w = WEAPONS[b], ev = evoOf(b);
      return '<div class="zi"><b>' + w.icon + ' ' + esc(w.name) + '</b><span class="zs">⭐' + w.cost + ' ・ ⏱' + w.build + 's</span><span class="wst">' + wStats(w) + '</span><span>' + esc(w.desc) + '</span>' +
        (ev.length ? '<div class="zev">' + ev.map(u => { const e = WEAPONS[u.id], ok = isOpen(u.id); return '<div class="' + (ok ? '' : 'unk') + '">' + (ok ? e.icon + ' <b>' + esc(e.name) + '</b>　<span class="wst">' + wStats(e) + '</span><br>' + esc(e.desc) : '🔒 ？？？') + '</div>'; }).join('') + '</div>' : '') + '</div>';
    }).join('') + '<div class="zi' + (allClear() ? '' : ' unk') + ' boss"><b>' + (allClear() ? '☄️ 試作型ノヴァ' : '🔒 ？？？') + '</b><span>' + (allClear() ? '<span class="wst">' + wStats(WEAPONS.nova) + '</span>' + esc(WEAPONS.nova.desc) : 'すべての作戦をクリアすると解禁') + '</span></div></div>';
  } else {
    body = '<div class="zlist">' + RD.BODIES.map(b => '<div class="zi"><b><span class="tier ' + b.tier + '">' + TIER[b.tier].name + '</span> ' + esc(b.name) + '</b><span class="zs">⭐' + b.cost + ' ・ ❤' + b.hp + ' ・ 👟' + b.speed + ' ・ ⏱' + b.build + 's</span><span>' + esc(b.note || plusText(b.plus) || '特性なし') + '</span></div>').join('') + '</div>';
  }
  showOv('<h1>図鑑</h1><div class="tabs">' + tabs.map(([id, n]) => '<button data-zt="' + id + '" class="' + (zukanTab === id ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' + body +
    '<div class="btns sticky"><button class="primary" id="zkOk">戻る</button></div>');
  $('ovCard').querySelectorAll('[data-zt]').forEach(b => b.onclick = () => { zukanTab = b.dataset.zt; zukanScreen(back); });
  $('zkOk').onclick = back;
}
// 記録：累計の数字と進み具合
function recordScreen(back) {
  const st = SAVE.stats || {}, n = ORDER.filter(cleared).length;
  const r = (k, v) => '<span>' + k + '</span><b>' + v + '</b>';
  showOv('<h1>記録</h1><div class="res">' +
    r('クリアした作戦', n + ' / ' + ORDER.length) + r('🔥 高難度クリア', ORDER.filter(clearedH).length + ' / ' + ORDER.length) +
    (cleared('v4') ? r('第5章（エクストラ）', C5.filter(cleared).length + ' / ' + C5.length + (C5.some(clearedH) ? '　🔥' + C5.filter(clearedH).length : '')) : '') +
    (exDone() && DEEP.length ? r('第6〜8章（深淵）', DEEP.filter(cleared).length + ' / ' + DEEP.length + (DEEP.some(clearedH) ? '　🔥' + DEEP.filter(clearedH).length : '')) : '') +
    (SPS.length && chOpen(chOf(SPS[0])) ? r('スペシャル', SPS.filter(cleared).length + ' / ' + SPS.length + (SPS.some(clearedH) ? '　🔥' + SPS.filter(clearedH).length : '')) : '') +
    (SAVE.endless && SAVE.endless.runs.length ? r('♾ エンドレス 最長生存', fmtT(SAVE.endless.best.t) + '　💥' + SAVE.endless.best.kills + '　👹' + SAVE.endless.best.bosses) : '') +
    r('🧬 進化パーツ', UNLOCKS.filter(u => isOpen(u.id)).length + ' / ' + UNLOCKS.length) +
    r('👾 出会った敵', Object.keys(SAVE.seenE || {}).length + ' / ' + Object.keys(ENEMIES).filter(k => ENEMIES[k].desc).length) +
    r('出撃回数 / 勝利', (st.plays || 0) + ' / ' + (st.wins || 0)) + r('累計撃破', (st.kills || 0).toLocaleString()) +
    r('建造したロボット / 失ったロボット', (st.built || 0) + ' / ' + (st.lost || 0)) + r('最大連続撃破', '×' + (st.bestCombo || 0)) +
    r('模倣機の撃破', st.bosses || 0) + r('プレイ時間', Math.floor((st.time || 0) / 3600) + '時間' + Math.floor((st.time || 0) % 3600 / 60) + '分') +
    '</div>' + (seen('ending') ? '<div class="pmenu"><button id="rcEnd">🎬 エンディングをもう一度見る</button></div>' : '') +
    '<div class="btns"><button class="primary" id="rcOk">戻る</button></div>');
  if ($('rcEnd')) $('rcEnd').onclick = () => showEnding(() => recordScreen(back));
  $('rcOk').onclick = back;
}
function addStats(S) {
  const st = SAVE.stats = SAVE.stats || {};
  st.plays = (st.plays || 0) + 1; if (S.over === 'win') st.wins = (st.wins || 0) + 1;
  st.kills = (st.kills || 0) + S.kills; st.built = (st.built || 0) + S.built; st.lost = (st.lost || 0) + S.lost;
  st.bestCombo = Math.max(st.bestCombo || 0, combo.best); st.bosses = (st.bosses || 0) + (S.bossKills || 0); st.time = (st.time || 0) + Math.round(S.t);
}
// エンディング：締めの通信 → スタッフロール
const CREDITS = [
  ['h', 'ROBOT DEFENSE'], ['s', '前線基地防衛記録'], ['g'],
  ['t', '企画・監修'], ['n', 'naosugi'], ['g'],
  ['t', 'ゲームデザイン・プログラム'], ['n', 'Claude（Anthropic）'], ['g'],
  ['t', 'グラフィック・サウンド'], ['n', 'three.js と WebAudio による手作り'], ['g'],
  ['t', '原案世界'], ['n', 'INFINITE SHOT 3D II'], ['g'],
  ['t', '管制'], ['n', 'アイ'], ['g'],
  ['t', '出撃したロボット'], ['l', () => RD.BODIES.map(b => b.name)], ['g'],
  ['t', '交戦した侵略者'], ['l', () => Object.keys(ENEMIES).filter(k => ENEMIES[k].desc).map(k => ENEMIES[k].name)], ['g'],
  ['t', '使用ライブラリ'], ['n', 'three.js r186'], ['m', 'MIT License / © 2010-2026 three.js authors'], ['g'],
  ['t', '指揮'], ['n', 'あなた'], ['g'], ['g'],
  ['s', 'OMEGA原型は深淵へ消えた。'], ['s', '戦いは、INFINITE SHOT へ続く。'], ['g'],
  ['h', 'Thank you for playing'],
];
function showEnding(done) {
  markSeen('ending'); mode = 'select'; setMenu(true); AU.init(); AU.bgmStart(false);
  const html = CREDITS.map(([k, v]) => k === 'g' ? '<div class="cg"></div>' : k === 'l' ? '<div class="cl">' + v().map(x => '<span>' + esc(x) + '</span>').join('') + '</div>' : '<div class="c' + k + '">' + esc(v) + '</div>').join('');
  showOv('<div class="roll"><div class="rollIn" id="rollIn">' + html + '</div></div><div class="btns"><button class="ghost" id="rollSkip">スキップ</button></div>', 'story ending');
  const el = $('rollIn'), H = el.scrollHeight, dur = Math.max(28, H / 38);
  el.style.animationDuration = dur + 's';
  const fin = () => { clearTimeout(showEnding.t); done(); };
  showEnding.t = setTimeout(fin, dur * 1000 + 600);
  $('rollSkip').onclick = fin;
}

function togglePause() {
  if (mode !== 'play' || building) return;
  paused = !paused;
  if (paused) pauseMenu(); else hideOv();
}
function pauseMenu() {
  showOv('<h1>一時停止</h1><p class="dim">' + esc(S.st.name) + '「' + esc(S.st.sub) + '」　🎯 ' + esc(goalText(S.st)) + '</p><div class="pmenu">' +
    '<button class="primary big" id="re">▶ 再開</button><button id="howP">遊び方</button><button id="muteP">' + (AU.muted ? '🔇 音：オフ' : '🔊 音：オン') + '</button><button id="setP">⚙ 設定</button>' +
    '<button id="rs">やり直す（ボディ再抽選）</button><button id="qs">作戦選択へ戻る</button></div>');
  $('re').onclick = togglePause; $('rs').onclick = () => { paused = false; startGame(); };
  $('qs').onclick = () => { paused = false; exitPilot(); stageSelect(); };
  $('howP').onclick = () => howTo(pauseMenu); $('setP').onclick = () => settingsScreen(pauseMenu);
  $('muteP').onclick = () => { AU.init(); AU.setMute(!AU.muted); muteLabel(); pauseMenu(); };
}
$('pauseBtn').addEventListener('click', togglePause);
$('viewBtn').addEventListener('click', toggleView);
const muteLabel = () => { $('muteBtn').textContent = AU.muted ? '🔇' : '🔊'; };
$('muteBtn').addEventListener('click', () => { AU.init(); AU.setMute(!AU.muted); muteLabel(); }); muteLabel();
document.addEventListener('click', e => { if (e.target.closest('button')) { AU.init(); AU.S.ui(); } }, true);
// 速さ：押すたびに ×1 → ×2 → ×3 → ×4 → ×1。1フレームに speed 回だけ同じ刻みで進めるので、速くしても動きは変わらない
const SPEED_MAX = 4;
$('spdBtn').addEventListener('click', () => { speed = speed >= SPEED_MAX ? 1 : speed + 1; $('spdBtn').textContent = '×' + speed; });
addEventListener('keydown', e => {
  if (pilot && (e.key === 'ArrowLeft' || e.key === 'a')) turnTo(pYawT + .4); if (pilot && (e.key === 'ArrowRight' || e.key === 'd')) turnTo(pYawT - .4); if (pilot && e.key === 's') turnTo(pYawT + Math.PI);
  if (e.key === 'Escape' && sel && mode === 'play' && !building) { sel = null; updInfo(); return; }
  if (e.key === 'Escape' || e.key === 'p') togglePause(); if (e.key === 'b' && !building) openBuild(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !paused && !building) togglePause(); });

// ---------- ループ ----------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (mode === 'play' && !paused && !building) {
    const rate = sel ? .25 : 1; // ロボットを選んでいる間はスロー
    for (let i = 0; i < speed; i++) step(S, dt * rate);
  }
  if (S) {
    for (const f of S.fx) addFx(f); S.fx.length = 0;
    for (const m of S.msgs) toast(m.text, m.kind); S.msgs.length = 0;
    sync(dt); updHud(); updTags(); updEdges(); if (mode === 'play') checkNewEnemies();
    canvas.classList.toggle('slowmo', !!sel && mode === 'play' && !building);
    if (mode === 'play' && S.over) { // 勝敗の告知を見せてから結果画面へ
      exitPilot(); mode = 'ending'; closeBuild(); sel = null; AU.bgmStop();
      const win = S.over === 'win'; if (win) AU.S.win(); else AU.S.lose();
      banner(win ? 'MISSION COMPLETE' : 'MISSION FAILED', win ? '作戦成功' : (S.baseHP <= 0 ? '拠点陥落' : S.loseWhy || '時間切れ'), win ? 'good' : 'boss', 1.6);
      if (!win) shake(.5, .8);
      setTimeout(endGame, 1500);
    }
  }
  for (const gt of M.gates || []) { gt.rotation.y += dt * 1.5; gt.rotation.x = Math.sin(now / 900) * .3; gt.visible = !S || !S.st.pathOpen || !(S.st.pathOpen[gt.userData.pi] > S.t); }
  if (S && M.baseGun) {
    M.baseGun.visible = S.homeGun > 0; M.baseBarrels.forEach((b, i) => b.visible = S.homeGun > i);
    M.baseGun.rotation.y = lerpAngle(M.baseGun.rotation.y, S.homeObj.face || 0, .3);
    M.baseDome.visible = S.homeShield > 0; M.baseDome.material.opacity = .08 + .22 * (S.homeShield / (S.homeShieldMax || 1)) + Math.sin(now / 200) * .03;
  }
  updChev(now);
  if (M.baseGlow) M.baseGlow.material.opacity = .12 + Math.sin(now / 400) * .05 + (S && S.enemies.some(e => e.atBase) ? .12 * (Math.sin(now / 90) > 0 ? 1 : 0) : 0);
  if (mode === 'title' || mode === 'select') { // メニューの背景：戦場をゆっくり回って見せる
    const a = now / 30000, R = Math.max(mapW, mapD) * .45 + 8; pCam.position.set(mapCX + Math.sin(a) * R, R * .38, mapCZ + Math.cos(a) * R); pCam.lookAt(mapCX, 0, mapCZ);
  }
  if (M.baseRing) { M.baseRing.position.y = 1.5 + Math.sin(now / 500) * .08; M.baseRing.visible = !pilot; } // 乗っている間は視界の邪魔になるので消す
  if (markerT > 0) { markerT -= dt; marker.material.opacity = Math.max(0, markerT / .6); marker.scale.setScalar(1 + (.6 - markerT)); if (markerT <= 0) marker.visible = false; }
  updFx(dt); updParts(dt); updCombo(dt); updPilot(dt);
  let sx = 0, sz = 0;
  if (shakeT > 0) { shakeT -= dt; const m = shakeMag * Math.max(0, shakeT) * 2 / (pilot ? 4 : camS.zoom || 1); sx = (Math.random() - .5) * m; sz = (Math.random() - .5) * m; cam.position.x += sx; cam.position.z += sz; if (shakeT <= 0) shakeMag = 0; }
  renderer.render(scene, cam);
  if (sx || sz) { cam.position.x -= sx; cam.position.z -= sz; }
}
// 試走・デバッグ用：ワールド座標→画面座標
window.RD_proj = (x, z, y = 0) => { const p = new T.Vector3(x, y, z).project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; };
const BACKDROP = STAGES.find(s => s.wide) || STAGES[0]; setMapDims(BACKDROP);
buildMap(BACKDROP, BACKDROP.paths.map(p => ({ segs: p.slice(1).map((b, i) => { const a = p[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ax: a[0], az: a[1], bx: b[0], bz: b[1], len, ux: (b[0] - a[0]) / len, uz: (b[1] - a[1]) / len }; }) })));
fit();
titleScreen();
requestAnimationFrame(frame);
})();
