/* ROBOTS CODE 3D描画（three.js）
 * ブロックはマスの [x,x+1]×[y,y+1]×[z,z+1]。ロボットや敵は足元が (x+0.5, y, z+0.5)
 */
var VIEW = (function () {
  var T = THREE;
  var renderer, scene, camera, hemi, sun;
  var root, blockGroup, markerGroup, fxGroup;
  var st = null, blocks = {}, W = 1, D = 1;
  var meshesByType = {};
  var robots = [], enemies = {}, rocks = {}, magmaMeshes = {}, ghosts = [], focus = 0;
  var cargoMeshes = {}, switchMeshes = [], goalObjs = [], defendObj = null, gateObjs = [], doorObjs = {}, panelObjs = {};
  var coinObjs = {}, depotObjs = [], turretObjs = {}, jarLabel = null;
  function setGates(t) {
    gateObjs.forEach(function (o) {
      var open = (t % o.p) === o.open;
      o.bars.visible = !open;
      o.lamp.material.color.setHex(open ? 0x4dff9a : 0xff4d4d);
    });
  }
  var anims = [], particles = [], raf = 0, aliveUntil = 0, titleMode = false;
  var skinName = '', robotSkin = 'default', cutaway = false;
  var EL0 = 0.74, AZ0 = Math.PI / 4;
  var cam = { az: AZ0, azGoal: AZ0, el: EL0, elGoal: EL0, dist: 12, center: new T.Vector3(), target: new T.Vector3(), follow: 0.35, zoom: 1, uz: 1, uzGoal: 1, pan: new T.Vector3(), panGoal: new T.Vector3() };
  var interactive = false;
  var host = null, lastW = 0, lastH = 0;

  /* ---------- テクスチャ ---------- */
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function hex(c) { return '#' + ('000000' + c.toString(16)).slice(-6); }
  function shade(c, k) {
    var r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    r = Math.max(0, Math.min(255, Math.round(r * k))); g = Math.max(0, Math.min(255, Math.round(g * k))); b = Math.max(0, Math.min(255, Math.round(b * k)));
    return (r << 16) | (g << 8) | b;
  }
  function tex(seed, paint) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 16;
    var g = cv.getContext('2d'), r = rng(seed);
    paint(g, r);
    var t = new T.CanvasTexture(cv);
    t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false;
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  // ブロックの境目が見えるように、ふちに細い線を引く
  function edge(g, c, sides) {
    g.fillStyle = hex(c);
    sides = sides || 'tblr';
    if (sides.indexOf('t') >= 0) g.fillRect(0, 0, 16, 1);
    if (sides.indexOf('b') >= 0) g.fillRect(0, 15, 16, 1);
    if (sides.indexOf('l') >= 0) g.fillRect(0, 0, 1, 16);
    if (sides.indexOf('r') >= 0) g.fillRect(15, 0, 1, 16);
  }
  function noise(g, r, base, amp, from, to) {
    for (var y = from || 0; y < (to || 16); y++) for (var x = 0; x < 16; x++) {
      g.fillStyle = hex(shade(base, 1 + (r() - 0.5) * amp)); g.fillRect(x, y, 1, 1);
    }
  }
  var SKINS = {
    grass: { grass: 0x62c44b, dirt: 0x8b5a2b, stone: 0x8d939c, sky: 0x9ad8ff, fog: 0xd6f1ff, decor: 'flower', seed: 11 },
    forest: { grass: 0x3f9e44, dirt: 0x75502c, stone: 0x7c8c86, sky: 0xa9e6cf, fog: 0xd2eee0, decor: 'tree', moss: true, seed: 77 },
    volcano: { grass: 0x5d4f4a, dirt: 0x6e3a28, stone: 0x48434e, sky: 0x3a2234, fog: 0x55303d, decor: 'lava', ash: true, seed: 31 },
    village: { grass: 0x78c94f, dirt: 0x8d5d2e, stone: 0xa5a9b0, sky: 0xa8dcff, fog: 0xe0f4ff, decor: 'house', seed: 53 },
    desert: { grass: 0xe8c878, dirt: 0xd6ad5c, stone: 0xc39662, sky: 0xffd9a0, fog: 0xffefd2, decor: 'cactus', seed: 97 },
    snow: { grass: 0xf3f7ff, dirt: 0x7b5b3c, stone: 0x8e9bb0, sky: 0xbfd9f0, fog: 0xeaf3fb, decor: 'pine', seed: 63 },
    factory: { grass: 0x9aa4b2, dirt: 0x5f6672, stone: 0x434a55, sky: 0x2c3646, fog: 0x4f5d72, decor: 'pipe', plate: true, seed: 41 },
    sky: { grass: 0x86d95e, dirt: 0x9b6a3c, stone: 0xe3ebf5, sky: 0x76c4ff, fog: 0xcfeaff, decor: 'flower', clouds: true, seed: 23 },
    ocean: { grass: 0x67cf7a, dirt: 0xdcc78c, stone: 0x6f8ea3, sky: 0x8fe0ff, fog: 0xd4f4ff, decor: 'palm', water: 0x2f9be0, seed: 71 },
    castle: { grass: 0x5aa64a, dirt: 0x6f6a62, stone: 0x9c968a, sky: 0x8a7cc8, fog: 0xcbbfe8, decor: 'banner', seed: 89 },
    library: { grass: 0xb5835a, dirt: 0x7a5236, stone: 0x8f7f6e, sky: 0x3b2a20, fog: 0x5a4334, decor: 'book', plank: true, seed: 17 },
    cave: { grass: 0x6a7a8c, dirt: 0x4a4f5a, stone: 0x3a3f4a, sky: 0x141a26, fog: 0x232c3d, decor: 'gem', seed: 59 },
    city: { grass: 0x8c939c, dirt: 0x6b7079, stone: 0x50565f, sky: 0xffb08a, fog: 0xffd6c0, decor: 'lamp', plate: true, seed: 37 },
    space: { grass: 0x5a5f7a, dirt: 0x3c3f55, stone: 0x2c2e40, sky: 0x070a1a, fog: 0x10142a, decor: 'star', seed: 83 },
    lab: { grass: 0xe8eef5, dirt: 0xb8c4d2, stone: 0x8fa0b5, sky: 0xdff3ff, fog: 0xf2f9ff, decor: 'none', plate: true, seed: 13 },
    hyper: { grass: 0xb48cff, dirt: 0x6a4fb3, stone: 0x40307a, sky: 0x1a1036, fog: 0x2a1c52, decor: 'star', seed: 7 },
    vault: { grass: 0x4a4f5e, dirt: 0x33363f, stone: 0x6b6f7a, sky: 0x15171f, fog: 0x2a2d38, decor: 'gem', plate: true, seed: 47 }
  };
  var MATS = {};
  function buildMaterials(name) {
    var S = SKINS[name] || SKINS.grass, seed = S.seed;
    var top = tex(seed + 1, function (g, r) {
      noise(g, r, S.grass, name === 'snow' ? 0.08 : 0.28);
      for (var i = 0; i < 10; i++) { g.fillStyle = hex(shade(S.grass, name === 'snow' ? 0.93 : 1.25)); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); }
      if (S.moss) for (var j = 0; j < 8; j++) { g.fillStyle = hex(shade(S.grass, 0.75)); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 2, 1); }
      if (S.ash) for (var k = 0; k < 4; k++) { g.fillStyle = '#ff7a2a'; g.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 1, 1); }
      if (S.plate) { g.fillStyle = hex(shade(S.grass, 1.18)); g.fillRect(1, 1, 14, 1); g.fillRect(1, 1, 1, 14); g.fillStyle = hex(shade(S.grass, 0.7)); [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(function (q) { g.fillRect(q[0], q[1], 1, 1); }); }
      if (S.plank) { g.fillStyle = hex(shade(S.grass, 0.7)); g.fillRect(0, 5, 16, 1); g.fillRect(0, 10, 16, 1); }
      edge(g, shade(S.grass, name === 'snow' ? 0.8 : 0.62));
    });
    var side = tex(seed + 2, function (g, r) {
      noise(g, r, S.dirt, 0.3, 0, 16);
      for (var x = 0; x < 16; x++) {
        var h = 3 + Math.floor(r() * 3);
        for (var y = 0; y < h; y++) { g.fillStyle = hex(shade(S.grass, 1 + (r() - 0.5) * 0.3)); g.fillRect(x, y, 1, 1); }
      }
      edge(g, shade(S.dirt, 0.6), 'blr');
      g.fillStyle = hex(shade(S.grass, 0.62)); g.fillRect(0, 0, 16, 1);
    });
    var dirt = tex(seed + 3, function (g, r) {
      noise(g, r, S.dirt, 0.32);
      for (var i = 0; i < 6; i++) { g.fillStyle = hex(shade(S.dirt, 0.7)); g.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 2, 1); }
      edge(g, shade(S.dirt, 0.6));
    });
    var stone = tex(seed + 4, function (g, r) {
      noise(g, r, S.stone, 0.18);
      g.fillStyle = hex(shade(S.stone, 0.72));
      for (var i = 0; i < 5; i++) { var x = Math.floor(r() * 14), y = Math.floor(r() * 14); g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y + 1, 1, 2); }
      if (S.moss) for (var j = 0; j < 7; j++) { g.fillStyle = hex(shade(0x4f8f45, 1 + (r() - 0.5) * 0.3)); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 4), 2, 1); }
      edge(g, shade(S.stone, 0.62));
    });
    var plank = tex(seed + 5, function (g, r) {
      noise(g, r, 0xe0a24a, 0.16);
      g.fillStyle = hex(0x9c5d1e);
      g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16);
      g.fillRect(0, 5, 16, 1); g.fillRect(0, 10, 16, 1);
      g.fillStyle = hex(0xf5c46e); g.fillRect(1, 1, 14, 1); g.fillRect(1, 6, 14, 1); g.fillRect(1, 11, 14, 1);
    });
    var crate = tex(seed + 6, function (g, r) {
      noise(g, r, 0xc98a45, 0.14);
      g.fillStyle = hex(0x6e3f16);
      g.fillRect(0, 0, 16, 2); g.fillRect(0, 14, 16, 2); g.fillRect(0, 0, 2, 16); g.fillRect(14, 0, 2, 16);
      for (var i = 0; i < 12; i++) { g.fillRect(2 + i, 2 + i, 2, 1); }
    });
    var sand = tex(seed + 7, function (g, r) {
      noise(g, r, 0xe6c46e, 0.16);
      for (var i = 0; i < 8; i++) { g.fillStyle = hex(0xc9a24e); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); }
      edge(g, 0xb08a3e);
    });
    var snow = tex(seed + 8, function (g, r) { noise(g, r, 0xf6f9ff, 0.06); edge(g, 0xc8d4e8); });
    var door = tex(seed + 10, function (g, r) {
      noise(g, r, 0x5a6478, 0.1); edge(g, 0x2b3140);
      g.fillStyle = '#ffd34d'; g.fillRect(3, 3, 10, 6);
      g.fillStyle = '#2b3140'; for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) g.fillRect(4 + i * 3, 4 + j * 3, 2, 2);
      g.fillStyle = '#65f6ff'; g.fillRect(6, 11, 4, 2);
    });
    var panel = tex(seed + 11, function (g, r) { noise(g, r, 0x23305a, 0.1); edge(g, 0x65f6ff); g.fillStyle = '#65f6ff'; g.fillRect(3, 3, 10, 1); g.fillRect(3, 12, 10, 1); });
    var rock = tex(seed + 9, function (g, r) {
      noise(g, r, 0x6d6874, 0.22);
      g.fillStyle = '#3c3842';
      for (var i = 0; i < 4; i++) { var x = 2 + Math.floor(r() * 10), y = 2 + Math.floor(r() * 10); g.fillRect(x, y, 4, 1); g.fillRect(x + 2, y + 1, 1, 3); }
      edge(g, 0x2f2c35);
    });
    function lam(t) { return new T.MeshLambertMaterial({ map: t }); }
    var mTop = lam(top), mSide = lam(side), mDirt = lam(dirt), mStone = lam(stone), mPlank = lam(plank);
    MATS = {
      grass: [mSide, mSide, mTop, mDirt, mSide, mSide],
      dirt: mDirt, stone: mStone, placed: mPlank, wood: mPlank, sand: lam(sand), snow: lam(snow),
      crate: lam(crate), rock: lam(rock), door: lam(door), panel: lam(panel),
      cooled: new T.MeshLambertMaterial({ map: stone, color: 0x7a4a3e }),
      colors: { grass: S.grass, dirt: S.dirt, stone: S.stone, cooled: 0x5a3a32, placed: 0xe0a24a, wood: 0xe0a24a, sand: 0xe6c46e, snow: 0xf6f9ff, door: 0x5a6478, panel: 0x23305a }
    };
    return S;
  }

  /* ---------- 初期化 ---------- */
  var magmaMat = null, ghostMat = null, ghostLine = null;
  // 3Dの表示を作る。Safari などで、タブをたくさん開いていると作れないことがある（そのときは false を返す。止まらないようにする）
  // 一度うまく作れなかった canvas は、同じこわれた中身を返しつづける（Safari）。作りなおすときは新しい canvas に取りかえる
  var glCanvas = null, glTried = false, canvasCb = null;
  function freshCanvas() {
    var nc = glCanvas.cloneNode(false);
    glCanvas.parentNode.replaceChild(nc, glCanvas);
    glCanvas = nc; bindGestures(nc);
    if (canvasCb) canvasCb(nc);
  }
  function makeRenderer() {
    if (renderer) return true;
    if (glTried) freshCanvas();
    glTried = true;
    try {
      var r = new T.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: false, powerPreference: 'default' });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      r.outputColorSpace = T.SRGBColorSpace;
      if (r.getContext().isContextLost()) { try { r.dispose(); } catch (x) {} throw new Error('lost'); }
      renderer = r; lastW = lastH = -1;
      return true;
    } catch (e) { renderer = null; return false; }
  }
  function glOk() { return !!renderer; }
  // 作れているが、中身がなくなったまま（もどってこない）か
  function glLost() { try { return !!renderer && renderer.getContext().isContextLost(); } catch (e) { return true; } }
  function glRetry() { var ok = makeRenderer(); if (ok) { resize(); kick(300); } return ok; }
  // 中身がなくなった3Dの表示をすてて、新しい canvas で作りなおす
  function glReset() { try { if (renderer) renderer.dispose(); } catch (e) {} renderer = null; return glRetry(); }
  function onCanvas(cb) { canvasCb = cb; }
  // ページをはなれるときは3Dの表示を返す（Safari で読みこみなおしをくり返すと、たまって作れなくなるのをふせぐ）
  function glRelease() { try { if (renderer) { renderer.dispose(); renderer.forceContextLoss(); } } catch (e) {} }
  function init(canvas) {
    glCanvas = canvas;
    makeRenderer();
    bindGestures(canvas);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(30, 1, 0.1, 400);
    hemi = new T.HemisphereLight(0xffffff, 0x8a7a66, 1.25); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 12, 4); scene.add(sun);
    scene.add(new T.AmbientLight(0xffffff, 0.25));
    root = new T.Group(); scene.add(root);
    blockGroup = new T.Group(); markerGroup = new T.Group(); fxGroup = new T.Group();
    root.add(blockGroup); root.add(markerGroup); scene.add(fxGroup);
    magmaMat = new T.MeshLambertMaterial({ color: 0xff7a1a, emissive: 0xff3c00 });
    ghostMat = new T.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.25, depthWrite: false });
    ghostLine = new T.LineBasicMaterial({ color: 0x9be3ff, transparent: true, opacity: 0.9 });
    setSkin('grass');
  }
  function setSkin(name) {
    if (name === skinName && MATS.grass) return;
    skinName = name;
    var S = buildMaterials(name);
    scene.background = new T.Color(S.sky);
    scene.fog = new T.Fog(S.fog, 30, 90);
    hemi.intensity = name === 'volcano' || name === 'cave' || name === 'space' || name === 'library' ? 1.0 : 1.25;
  }
  function setHost(el) { host = el; resize(); }
  function resize() {
    if (!host || !renderer) return;
    var r = host.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    var cv = renderer.domElement;
    cv.style.left = r.left + 'px'; cv.style.top = r.top + 'px';
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    if (w !== lastW || h !== lastH) {
      lastW = w; lastH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      fitCamera();
      updateCamera(0);
      renderer.render(scene, camera);
    }
    kick(200);
  }

  /* ---------- 文字のふだ ---------- */
  function labelTex(text, bg, fg) {
    var cv = document.createElement('canvas');
    var g0 = cv.getContext('2d'); g0.font = 'bold 40px sans-serif';
    var tw = g0.measureText(text).width;
    var CW = Math.max(128, Math.ceil((tw + 32) / 32) * 32);
    cv.width = CW; cv.height = 64;
    var g = cv.getContext('2d');
    g.font = 'bold 40px sans-serif';
    var w = Math.min(CW - 4, Math.max(56, tw + 24));
    g.fillStyle = bg; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4;
    var x = (CW - w) / 2;
    g.beginPath();
    if (g.roundRect) g.roundRect(x, 6, w, 52, 18); else g.rect(x, 6, w, 52);
    g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, CW / 2, 34);
    var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    t.userData = { aspect: CW / 64 };
    return t;
  }
  function makeLabel(text, bg, fg, scale) {
    var tx = labelTex(text, bg, fg);
    var sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
    sp.material.userData.own = true; // 名札ごとに作る絵なので、消すときに GPU からも消す
    sp.renderOrder = 8; sp.scale.set((scale || 0.62) * tx.userData.aspect, scale || 0.62, 1);
    sp.userData.label = { text: text, bg: bg, fg: fg, s: scale || 0.62 };
    return sp;
  }
  function setLabel(sp, text, bg) {
    var L = sp.userData.label;
    if (L.text === text && (!bg || bg === L.bg)) return;
    L.text = text; if (bg) L.bg = bg;
    if (sp.material.map) sp.material.map.dispose();
    sp.material.map = labelTex(text, L.bg, L.fg); sp.material.needsUpdate = true;
    sp.scale.x = L.s * sp.material.map.userData.aspect;
  }
  function popText(x, y, z, text, bg, fg) {
    var sp = makeLabel(text, bg || '#ffd34d', fg || '#3a2400', 0.5);
    sp.position.set(x, y, z); fxGroup.add(sp);
    return tween(800, function (q) {
      sp.position.y = y + q * 0.7;
      sp.material.opacity = q > 0.6 ? 1 - (q - 0.6) / 0.4 : 1;
    }).then(function () { fxGroup.remove(sp); sp.material.map.dispose(); });
  }

  /* ---------- ステージを組み立てる ---------- */
  function clearGroup(g) {
    // ロボットなどの中の部品・名札の絵まで消す（ステージを何回も開くと、iPad などで3Dが消える原因になるため）
    while (g.children.length) {
      g.children.pop().traverse(function (o) {
        if (o.geometry && o.userData.own) o.geometry.dispose();
        var m = o.material;
        if (m && !Array.isArray(m) && m.userData && m.userData.own) { if (m.map) m.map.dispose(); m.dispose(); }
      });
    }
  }
  var BOX = null;
  function build(stage, world, opt) {
    opt = opt || {};
    st = stage; titleMode = !!opt.title;
    setSkin(opt.skin || 'grass');
    if (!BOX) BOX = new T.BoxGeometry(1, 1, 1);
    W = world.W; D = world.D;
    blocks = {};
    for (var k in world.blocks) blocks[k] = world.blocks[k];
    robots.forEach(function (r) { root.remove(r.group); });
    clearGroup(blockGroup); clearGroup(markerGroup); clearGroup(fxGroup);
    meshesByType = {}; cargoMeshes = {}; switchMeshes = []; goalObjs = []; particles = []; anims = [];
    robots = []; enemies = {}; rocks = {}; magmaMeshes = {}; ghosts = []; defendObj = null; coinObjs = {}; depotObjs = []; turretObjs = {}; tapGroup = null;
    focus = Math.min(focus, (world.robots || [1]).length - 1);
    rebuildBlocks();
    buildDecor(world, opt.busy || {});
    // 目印
    (world.targets || []).forEach(function (t) {
      var ring = new T.Mesh(new T.RingGeometry(0.3, 0.46, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95, side: T.DoubleSide }));
      ring.userData.own = true;
      ring.rotation.x = -Math.PI / 2; ring.position.set(t.x + 0.5, t.y + 0.02, t.z + 0.5);
      markerGroup.add(ring);
      var glow = new T.Mesh(new T.PlaneGeometry(0.62, 0.62), new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.35, depthWrite: false }));
      glow.userData.own = true; glow.rotation.x = -Math.PI / 2; glow.position.set(t.x + 0.5, t.y + 0.015, t.z + 0.5);
      markerGroup.add(glow);
    });
    (world.switches || []).forEach(function (s) {
      var g = new T.Group();
      var base = new T.Mesh(new T.CylinderGeometry(0.36, 0.38, 0.06, 20), new T.MeshLambertMaterial({ color: 0x3b4252 }));
      var btn = new T.Mesh(new T.CylinderGeometry(0.26, 0.29, 0.1, 20), new T.MeshLambertMaterial({ color: 0xff5d73, emissive: 0x551020 }));
      base.userData.own = btn.userData.own = true;
      base.position.y = 0.03; btn.position.y = 0.1;
      g.add(base); g.add(btn); g.position.set(s.x + 0.5, s.y, s.z + 0.5);
      g.userData.btn = btn;
      markerGroup.add(g); switchMeshes.push(g);
    });
    (world.goals || []).forEach(function (goal) {
      var gg = new T.Group();
      var beam = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 2.6, 18, 1, true), new T.MeshBasicMaterial({ color: 0x7dffb2, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
      beam.position.y = 1.3;
      var ring2 = new T.Mesh(new T.RingGeometry(0.28, 0.45, 24), new T.MeshBasicMaterial({ color: 0x7dffb2, side: T.DoubleSide }));
      ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02;
      var gem = new T.Mesh(new T.OctahedronGeometry(0.2), new T.MeshLambertMaterial({ color: 0xffd34d, emissive: 0x806010 }));
      gem.position.y = 1.15;
      beam.userData.own = ring2.userData.own = gem.userData.own = true;
      gg.add(beam); gg.add(ring2); gg.add(gem);
      gg.position.set(goal.x + 0.5, goal.y, goal.z + 0.5);
      gg.userData.gem = gem;
      markerGroup.add(gg); goalObjs.push(gg);
    });
    (world.cargos || []).forEach(function (c) {
      var m = new T.Mesh(BOX, MATS.crate);
      m.scale.set(0.72, 0.72, 0.72);
      m.position.set(c.x + 0.5, c.y + 0.36, c.z + 0.5);
      if (c.num != null) { var lb = makeLabel(numText(c.num), '#fff4d6', '#3a2400', 0.7); lb.position.set(0, 0.95, 0); m.add(lb); }
      markerGroup.add(m); cargoMeshes[c.id] = m;
    });
    (world.rocks || []).forEach(function (rk) { if (rk.alive) rocks[rk.id] = makeRock(rk); });
    Object.keys(world.magma || {}).forEach(function (key) { var p = key.split(',').map(Number); addMagmaMesh(p[0], p[1], p[2]); });
    (world.ghosts || []).forEach(function (gh) {
      if (blocks[gh.x + ',' + gh.y + ',' + gh.z]) return;
      var m = new T.Mesh(BOX, ghostMat); m.scale.set(0.96, 0.96, 0.96);
      var l = new T.LineSegments(new T.EdgesGeometry(BOX), ghostLine); l.userData.own = true;
      m.add(l);
      m.position.set(gh.x + 0.5, gh.y + 0.5, gh.z + 0.5);
      markerGroup.add(m); ghosts.push({ x: gh.x, y: gh.y, z: gh.z, mesh: m });
    });
    Object.keys(world.marks || {}).forEach(function (key) {
      var p = key.split(','), x = +p[0], z = +p[1], y = world.top(x, z);
      var m = new T.Mesh(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ map: markTex(world.marks[key]), transparent: true }));
      m.userData.own = true; m.rotation.x = -Math.PI / 2; m.position.set(x + 0.5, y + 0.012, z + 0.5);
      markerGroup.add(m);
    });
    if (world.base) {
      var b = world.base;
      for (var bx = b.x0; bx < b.x0 + b.w; bx++) for (var bz = b.z0; bz < b.z0 + b.d; bz++) {
        if (!(bx === b.x0 || bz === b.z0 || bx === b.x0 + b.w - 1 || bz === b.z0 + b.d - 1)) continue;
        var q = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), new T.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.32, depthWrite: false }));
        q.userData.own = true; q.rotation.x = -Math.PI / 2; q.position.set(bx + 0.5, b.y + 0.014, bz + 0.5);
        markerGroup.add(q);
      }
      var fl = makeFlag(); fl.position.set(b.x0 + b.w / 2, b.y, b.z0 + b.d / 2); markerGroup.add(fl);
    }
    doorObjs = {}; panelObjs = {};
    (world.doors || []).forEach(function (d) {
      var lb = makeLabel('あと' + d.left + '回', '#1e2e66', '#ffffff', 0.44); lb.position.set(d.x + 0.5, d.y + 2.4, d.z + 0.5); markerGroup.add(lb);
      doorObjs[d.id] = { label: lb, d: d };
    });
    (world.panels || []).forEach(function (pn) {
      var lb = makeLabel('？', '#23305a', '#65f6ff', 0.5); lb.position.set(pn.x + 0.5, pn.y + 1.5, pn.z + 0.5); markerGroup.add(lb);
      panelObjs[pn.id] = { label: lb };
    });
    gateObjs = [];
    (world.gates || []).forEach(function (gt) {
      var g = new T.Group();
      g.add(box(0.12, 1.9, 0.12, 0x596277, -0.44, 0.95, 0)); g.add(box(0.12, 1.9, 0.12, 0x596277, 0.44, 0.95, 0));
      var bars = new T.Group();
      for (var bi = 0; bi < 4; bi++) bars.add(box(0.8, 0.07, 0.07, 0xff4d4d, 0, 0.3 + bi * 0.45, 0, true));
      g.add(bars);
      var lamp = box(0.18, 0.18, 0.18, 0x4dff9a, 0, 1.95, 0, true); g.add(lamp);
      var lb = makeLabel('÷' + gt.p + ' 余り' + gt.open, '#1e2e66', '#ffffff', 0.42); lb.position.set(0, 2.4, 0); g.add(lb);
      g.position.set(gt.x + 0.5, gt.y, gt.z + 0.5);
      var hz = world.blocks[(gt.x - 1) + ',' + (gt.y - 1) + ',' + gt.z] || world.blocks[(gt.x + 1) + ',' + (gt.y - 1) + ',' + gt.z];
      if (!hz) g.rotation.y = Math.PI / 2;
      markerGroup.add(g); gateObjs.push({ g: g, bars: bars, lamp: lamp, p: gt.p, open: gt.open });
    });
    (world.lasers || []).forEach(function (gt) {
      var g = new T.Group();
      g.add(box(0.14, 1.5, 0.14, 0x3a3f4a, -0.46, 0.75, 0)); g.add(box(0.14, 1.5, 0.14, 0x3a3f4a, 0.46, 0.75, 0));
      var bars = new T.Group();
      for (var bi = 0; bi < 3; bi++) {
        var bm = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: 0xff2a4a, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
        bm.scale.set(0.8, 0.05, 0.05); bm.position.y = 0.35 + bi * 0.4; bars.add(bm);
      }
      g.add(bars);
      var lamp = box(0.16, 0.16, 0.16, 0x4dff9a, -0.46, 1.58, 0, true); g.add(lamp);
      var lb = makeLabel('÷' + gt.p + ' 余り' + gt.open, '#5a1020', '#ffffff', 0.42); lb.position.set(0, 2.1, 0); g.add(lb);
      g.position.set(gt.x + 0.5, gt.y, gt.z + 0.5);
      var hz = world.blocks[(gt.x - 1) + ',' + (gt.y - 1) + ',' + gt.z] || world.blocks[(gt.x + 1) + ',' + (gt.y - 1) + ',' + gt.z];
      if (!hz) g.rotation.y = Math.PI / 2;
      markerGroup.add(g); gateObjs.push({ g: g, bars: bars, lamp: lamp, p: gt.p, open: gt.open });
    });
    setGates(1);
    if (stage && stage.stopGoal) goalObjs.forEach(function (go) {
      var lb = makeLabel('ここで止まる', '#ff8a3d', '#ffffff', 0.44); lb.position.set(0, 2.9, 0); go.add(lb);
    });
    if (stage && stage.layerW) {
      var my = 0; world.heights.forEach(function (row) { row.forEach(function (v) { if (v > my) my = v; }); });
      for (var lw = 0; lw * stage.layerW < W; lw++) {
        var ll = makeLabel('w=' + lw, '#8a3fd0', '#ffffff', 0.5 + W * 0.04); ll.position.set(lw * stage.layerW + (stage.layerW - 1) / 2, my + 1.6, -0.4); markerGroup.add(ll);
      }
    }
    if (stage && stage.coords) {
      var gy = 99; world.heights.forEach(function (row) { row.forEach(function (v) { if (v >= 0 && v < gy) gy = v; }); });
      for (var ax = 0; ax < W; ax++) { var l1 = makeLabel(String(ax), '#3d7bd9', '#ffffff', 0.4); l1.position.set(ax + 0.5, gy + 0.2, -0.6); markerGroup.add(l1); }
      for (var az = 0; az < D; az++) { var l2 = makeLabel(String(az), '#2fae6a', '#ffffff', 0.4); l2.position.set(-0.6, gy + 0.2, az + 0.5); markerGroup.add(l2); }
      var lx = makeLabel('x →', '#3d7bd9', '#ffffff', 0.46); lx.position.set(W + 0.4, gy + 0.2, -0.6); markerGroup.add(lx);
      var lz = makeLabel('z ↓', '#2fae6a', '#ffffff', 0.46); lz.position.set(-0.6, gy + 0.2, D + 0.4); markerGroup.add(lz);
    }
    if (world.defend) {
      defendObj = makeBase(); defendObj.position.set(world.defend.x + 0.5, world.top(world.defend.x, world.defend.z), world.defend.z + 0.5); markerGroup.add(defendObj);
    }
    // 実践モード：コイン・タレット置き場・敵の出口
    (world.coins || []).forEach(function (k) {
      if (k.got) return;
      coinObjs[k.id] = makeCoin(k);
      if (k.buried && blocks[k.x + ',' + k.y + ',' + k.z]) {
        // うまった宝：砂の山の上に ✕ じるし
        var xm = new T.Group();
        xm.add(box(0.7, 0.04, 0.12, 0xd8262c, 0, 0, 0)); xm.children[0].rotation.y = Math.PI / 4;
        xm.add(box(0.7, 0.04, 0.12, 0xd8262c, 0, 0, 0)); xm.children[1].rotation.y = -Math.PI / 4;
        xm.position.set(k.x + 0.5, k.y + 1.02, k.z + 0.5); markerGroup.add(xm);
        coinObjs[k.id].xmark = xm;
      }
    });
    (world.depots || []).forEach(function (dp) {
      var g = new T.Group();
      g.add(box(0.9, 0.9, 0.9, 0x4a5a7a, 0, 0.45, 0));
      g.add(box(0.94, 0.08, 0.94, 0xffd34d, 0, 0.9, 0));
      var t = makeTurret(); t.position.y = 0.94; t.scale.set(0.7, 0.7, 0.7); g.add(t);
      var lb = makeLabel('タレット ' + (world.tcfg ? world.tcfg.cost : 5) + 'pt', '#2b3a5a', '#ffd34d', 0.42); lb.position.set(0, 2.15, 0); g.add(lb);
      g.position.set(dp.x + 0.5, dp.y, dp.z + 0.5);
      markerGroup.add(g); depotObjs.push(g);
    });
    // マグマだまり：くめる（コストつき）。つぼ置き場：とっておいたつぼ
    jarLabel = null;
    if (world.mpool && world.magmaCfg) Object.keys(world.mpool).forEach(function (k, i) {
      if (!world.magmaCfg.cost) return;
      var p = k.split(',').map(Number), lb = makeLabel('くむ ' + world.magmaCfg.cost + 'pt', '#5a1a0a', '#ffb070', 0.38);
      lb.position.set(p[0] + 0.5, p[1] + 1.4, p[2] + 0.5); markerGroup.add(lb);
    });
    if (world.jarAt) {
      var jg = new T.Group(), jy = 0;
      for (var yy = 0; yy < 12; yy++) if (blocks[world.jarAt.x + ',' + yy + ',' + world.jarAt.z]) jy = yy + 1;
      jg.add(box(0.8, 0.08, 0.8, 0x6a4a3a, 0, 0.04, 0));
      var jm = makeJar(); jm.position.y = 0.08; jg.add(jm);
      jarLabel = makeLabel('つぼ ' + (world.jarStock || 0), '#5a1a0a', '#ffb070', 0.4); jarLabel.position.set(0, 1.1, 0); jg.add(jarLabel);
      jg.position.set(world.jarAt.x + 0.5, jy, world.jarAt.z + 0.5); markerGroup.add(jg);
    }
    (world.turrets || []).forEach(function (tu) {
      var m = makeTurret(); m.position.set(tu.x + 0.5, tu.y, tu.z + 0.5); m.userData.head.rotation.y = -(tu.d || 0) * Math.PI / 2;
      if (tu.ctx) m.add(box(0.16, 0.16, 0.16, 0x65f6ff, 0, 1.0, 0, true));
      markerGroup.add(m); turretObjs[tu.id] = m;
    });
    (world.gatesE || []).forEach(function (gt) {
      var g = new T.Group();
      g.add(box(0.14, 1.5, 0.14, 0x3a2050, -0.44, 0.75, 0)); g.add(box(0.14, 1.5, 0.14, 0x3a2050, 0.44, 0.75, 0)); g.add(box(1.02, 0.14, 0.14, 0x3a2050, 0, 1.5, 0));
      var pm = new T.Mesh(new T.PlaneGeometry(0.76, 1.4), new T.MeshBasicMaterial({ color: 0xb04dff, transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      pm.userData.own = true; pm.position.y = 0.72; g.add(pm);
      g.position.set(gt.x + 0.5, gt.y, gt.z + 0.5);
      if (gt.x === 0 || gt.x === W - 1) g.rotation.y = Math.PI / 2;
      markerGroup.add(g);
    });
    (world.enemies || []).forEach(function (e) { if (e.alive) enemies[e.id] = makeEnemy(e); });
    // ロボット
    (world.robots || []).forEach(function (r) {
      var R = makeRobot(r.t, robotSkin);
      if (world.vs) {
        // 対戦：チームの色の目じるし（おたすけロボは小さめで名札つき）
        var tc = [0x3d8bff, 0xff5a5a][r.team || 0];
        var cap = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 20), new T.MeshBasicMaterial({ color: tc, transparent: true, opacity: 0.85 }));
        cap.userData.own = true; cap.position.y = 0.04; R.group.add(cap);
        var fl = box(0.06, 0.5, 0.06, 0x333333, 0.22, 1.3, 0.18); R.group.add(fl);
        var fg = box(0.04, 0.2, 0.28, tc, 0.22, 1.48, 0.33, true); R.group.add(fg);
        if (r.helper) { R.group.scale.set(0.8, 0.8, 0.8); var hl = makeLabel('おたすけ', '#ffffff', '#2a2a2a', 0.34); hl.position.set(0, 1.9, 0); R.group.add(hl); }
      }
      root.add(R.group); robots.push(R);
      setRobot(R, r);
    });
    applyTags();
    fitCamera(true);
    kick(1500);
  }
  function numText(v, panel) { return st && (st.letters === true || (st.letters === 'panels' && panel)) && v >= 1 && v <= 26 ? String.fromCharCode(64 + v) : String(v); }
  var markCache = {};
  function markTex(ch) {
    if (markCache[ch]) return markCache[ch];
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var g = cv.getContext('2d');
    var col = { R: '#ff8a3d', L: '#3d9bff', J: '#2fc28a' }[ch] || '#b06bff';
    g.fillStyle = col; g.beginPath(); if (g.roundRect) g.roundRect(4, 4, 56, 56, 12); else g.rect(4, 4, 56, 56); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    if (ch === 'R') { g.moveTo(22, 50); g.lineTo(22, 26); g.lineTo(44, 26); g.moveTo(36, 18); g.lineTo(44, 26); g.lineTo(36, 34); }
    else if (ch === 'L') { g.moveTo(42, 50); g.lineTo(42, 26); g.lineTo(20, 26); g.moveTo(28, 18); g.lineTo(20, 26); g.lineTo(28, 34); }
    else if (ch === 'J') { g.moveTo(32, 50); g.lineTo(32, 16); g.moveTo(22, 26); g.lineTo(32, 16); g.lineTo(42, 26); }
    g.stroke();
    if ('RLJ'.indexOf(ch) < 0) { g.fillStyle = '#fff'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 34); }
    var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    markCache[ch] = t;
    return t;
  }
  function makeCoin(k) {
    var g = new T.Group();
    var big = k.val > 3;
    var c = new T.Mesh(new T.CylinderGeometry(big ? 0.34 : 0.28, big ? 0.34 : 0.28, 0.08, 20), new T.MeshLambertMaterial({ color: big ? 0xffb020 : 0xffd34d, emissive: 0x6a4a00 }));
    c.userData.own = true; c.rotation.x = Math.PI / 2; c.position.y = 0.5; g.add(c);
    var dot = box(0.1, 0.2, 0.1, 0xfff2a8, 0, 0.5, 0, true); g.add(dot);
    var sh = new T.Mesh(new T.CircleGeometry(0.2, 14), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }));
    sh.userData.own = true; sh.rotation.x = -Math.PI / 2; sh.position.y = 0.012; g.add(sh);
    if (k.val !== 3) { var lb = makeLabel('+' + k.val, '#6a4a00', '#ffffff', 0.38); lb.position.set(0, 0.95, 0); g.add(lb); }
    g.position.set(k.x + 0.5, k.y, k.z + 0.5);
    g.rotation.y = (k.x + k.z) % 2 ? Math.PI / 4 : -Math.PI / 4;
    markerGroup.add(g);
    return g;
  }
  function makeTurret() {
    var g = new T.Group();
    g.add(box(0.7, 0.3, 0.7, 0x3d4a66, 0, 0.15, 0));
    g.add(box(0.5, 0.36, 0.5, 0x5f7399, 0, 0.48, 0));
    var head = new T.Group(); head.position.y = 0.78;
    head.add(box(0.44, 0.26, 0.44, 0x8aa0c8, 0, 0, 0));
    head.add(box(0.12, 0.12, 0.42, 0x2b3346, 0, 0.02, -0.38));
    head.add(box(0.1, 0.1, 0.06, 0xff5d5d, 0, 0.16, 0.0, true));
    g.add(head); g.userData.head = head;
    return g;
  }
  // きょてん：小さなとりで（旗だとゴールに見えるので）。上に「きょてん」の名札
  function makeBase() {
    var g = new T.Group();
    g.add(box(0.78, 0.42, 0.78, 0xc9b48a, 0, 0.21, 0));
    [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(function (q) { g.add(box(0.22, 0.62, 0.22, 0xa8946a, q[0], 0.31, q[1])); g.add(box(0.26, 0.08, 0.26, 0x6a5a3a, q[0], 0.66, q[1])); });
    g.add(box(0.26, 0.3, 0.06, 0x5a3a1a, 0, 0.15, 0.4));
    g.add(box(0.04, 0.5, 0.04, 0xdfe6f5, 0, 0.67, 0));
    g.add(box(0.3, 0.18, 0.03, 0x3d8bff, 0.16, 0.82, 0));
    var lb = makeLabel('きょてん', '#2a6b3a', '#ffffff', 0.42); lb.position.set(0, 1.35, 0); g.add(lb);
    return g;
  }
  // マグマのつぼ（運ぶロボが持つ）
  function makeJar() {
    var g = new T.Group();
    g.add(box(0.34, 0.3, 0.34, 0x6a4a3a, 0, 0.15, 0));
    g.add(box(0.24, 0.08, 0.24, 0x4a3022, 0, 0.34, 0));
    g.add(box(0.2, 0.04, 0.2, 0xff6a1a, 0, 0.39, 0, true));
    return g;
  }
  function burnRobot(rid) {
    var Rb = robots[rid]; if (!Rb || !Rb.group.visible) return;
    var p = Rb.group.position;
    burst(p.x, p.y + 0.6, p.z, [0xff7a1a, 0x333333, 0xffd34d], 18, { speed: 1.6, up: 2.4, life: 0.8, size: 0.12 });
    popText(p.x, p.y + 1.5, p.z, 'こわれた', '#ff7a1a', '#2a2a2a');
    Rb.group.visible = false;
  }
  function makeFlag() {
    var g = new T.Group();
    g.add(box(0.06, 1.3, 0.06, 0xdfe6f5, 0, 0.65, 0));
    var f = box(0.5, 0.3, 0.04, 0xff5d73, 0.27, 1.12, 0); g.add(f);
    g.add(box(0.12, 0.12, 0.12, 0xffd34d, 0, 1.33, 0, true));
    return g;
  }

  function rebuildBlocks() {
    var byType = {};
    var limitY = cutaway && robots[focus] ? robots[focus].pos.y : 999;
    for (var k in blocks) {
      var p = k.split(','), y = +p[1];
      if (y > limitY) continue;
      var t = blocks[k];
      (byType[t] = byType[t] || []).push([+p[0], y, +p[2]]);
    }
    for (var t0 in meshesByType) { blockGroup.remove(meshesByType[t0]); meshesByType[t0].dispose(); }
    meshesByType = {};
    var dummy = new T.Object3D(), cA = new T.Color(0xffffff), cB = new T.Color(0xd9d9d9);
    for (var t in byType) {
      var list = byType[t];
      var mat = MATS[t] || MATS.dirt;
      var im = new T.InstancedMesh(BOX, mat, list.length);
      for (var i = 0; i < list.length; i++) {
        dummy.position.set(list[i][0] + 0.5, list[i][1] + 0.5, list[i][2] + 0.5);
        dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        // マスを数えやすいように、となりのブロックと明るさを少し変える（市松模様）
        im.setColorAt(i, ((list[i][0] + list[i][1] + list[i][2]) & 1) ? cB : cA);
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      blockGroup.add(im); meshesByType[t] = im;
    }
  }

  function buildDecor(world, busy) {
    var S = SKINS[skinName] || SKINS.grass; // 知らない景色名でも止まらないように
    var r = rng(W * 31 + D * 7 + (st && st.id ? st.id.charCodeAt(0) * 3 + st.id.charCodeAt(2) : 0));
    var cols = [0xff6b8a, 0xffd34d, 0xffffff, 0xb48cff];
    var hs = world.heights, minH = 99;
    hs.forEach(function (row) { row.forEach(function (v) { if (v > 0 && v < minH) minH = v; }); });
    function nearBusy(x, z) { return busy[(x + 1) + ',' + z] || busy[(x - 1) + ',' + z] || busy[x + ',' + (z + 1)] || busy[x + ',' + (z - 1)]; }
    function add(m) { markerGroup.add(m); }
    for (var z = 0; z < D; z++) for (var x = 0; x < W; x++) {
      var h = hs[z][x];
      if (h < 1 || h !== minH || blocks[x + ',' + (h - 1) + ',' + z] !== 'grass') continue;
      if (blocks[x + ',' + h + ',' + z]) continue;
      if (busy[x + ',' + z] || r() > (st && st.arena ? 0.16 : 0.28)) continue;
      var d = 'flower'; // マスの上には、通れないものに見えるかざり（木など）は置かない。小さな花だけ
      if (d === 'flower') {
        var f = box(0.12, 0.12, 0.12, cols[Math.floor(r() * cols.length)], x + 0.2 + r() * 0.6, h + 0.12, z + 0.2 + r() * 0.6);
        add(f); add(box(0.04, 0.12, 0.04, 0x2f8f3a, f.position.x, h + 0.05, f.position.z));
      } else if (nearBusy(x, z)) {
        if (d === 'lava' && r() < 0.5) add(box(0.4, 0.03, 0.4, 0xff6a1a, x + 0.5, h + 0.015, z + 0.5, true));
        continue;
      } else if (d === 'tree') {
        add(box(0.14, 0.5, 0.14, 0x6b4423, x + 0.5, h + 0.25, z + 0.5));
        add(box(0.6, 0.5, 0.6, shade(S.grass, 0.85 + r() * 0.3), x + 0.5, h + 0.7, z + 0.5));
      } else if (d === 'pine') {
        add(box(0.12, 0.3, 0.12, 0x6b4423, x + 0.5, h + 0.15, z + 0.5));
        add(box(0.62, 0.28, 0.62, 0x2f6e4a, x + 0.5, h + 0.42, z + 0.5));
        add(box(0.44, 0.26, 0.44, 0x37805a, x + 0.5, h + 0.68, z + 0.5));
        add(box(0.46, 0.06, 0.46, 0xffffff, x + 0.5, h + 0.83, z + 0.5));
        add(box(0.24, 0.22, 0.24, 0x3f9068, x + 0.5, h + 0.94, z + 0.5));
      } else if (d === 'cactus') {
        var ch = 0.5 + r() * 0.35;
        add(box(0.16, ch, 0.16, 0x3c9a4a, x + 0.5, h + ch / 2, z + 0.5));
        add(box(0.1, 0.22, 0.1, 0x3c9a4a, x + 0.66, h + ch * 0.55, z + 0.5));
        add(box(0.1, 0.18, 0.1, 0x3c9a4a, x + 0.34, h + ch * 0.45, z + 0.5));
      } else if (d === 'house') {
        var wc = [0xfff1d6, 0xffe0c2, 0xe9f1ff][Math.floor(r() * 3)], rc = [0xd9534f, 0x3d7bd9, 0x8a5a2b][Math.floor(r() * 3)];
        add(box(0.62, 0.42, 0.56, wc, x + 0.5, h + 0.21, z + 0.5));
        add(box(0.7, 0.12, 0.64, rc, x + 0.5, h + 0.48, z + 0.5));
        add(box(0.5, 0.12, 0.5, rc, x + 0.5, h + 0.6, z + 0.5));
        add(box(0.14, 0.22, 0.02, 0x7a4a20, x + 0.5, h + 0.11, z + 0.21));
      } else if (d === 'lava') {
        add(box(0.6, 0.03, 0.6, 0xff6a1a, x + 0.5, h + 0.015, z + 0.5, true));
      } else if (d === 'pipe') {
        add(box(0.18, 0.7, 0.18, 0x8a95a8, x + 0.3, h + 0.35, z + 0.5)); add(box(0.6, 0.18, 0.18, 0x8a95a8, x + 0.55, h + 0.62, z + 0.5));
        add(box(0.26, 0.08, 0.26, 0xffb020, x + 0.3, h + 0.04, z + 0.5));
      } else if (d === 'palm') {
        add(box(0.12, 0.7, 0.12, 0x9b6a3c, x + 0.5, h + 0.35, z + 0.5));
        add(box(0.7, 0.08, 0.18, 0x3fae4a, x + 0.5, h + 0.72, z + 0.5)); add(box(0.18, 0.08, 0.7, 0x3fae4a, x + 0.5, h + 0.72, z + 0.5));
      } else if (d === 'banner') {
        add(box(0.06, 0.9, 0.06, 0x6b4423, x + 0.5, h + 0.45, z + 0.5)); add(box(0.04, 0.4, 0.3, [0xd9534f, 0x3d7bd9, 0xffd34d][Math.floor(r() * 3)], x + 0.5, h + 0.7, z + 0.66));
      } else if (d === 'book') {
        for (var bi = 0; bi < 3; bi++) add(box(0.5, 0.08, 0.36, [0xd9534f, 0x3d7bd9, 0x2fae6a, 0xffd34d][Math.floor(r() * 4)], x + 0.5, h + 0.04 + bi * 0.08, z + 0.5));
      } else if (d === 'gem') {
        add(box(0.16, 0.3, 0.16, [0x7fe9ff, 0xb48cff, 0xff7ac8][Math.floor(r() * 3)], x + 0.3 + r() * 0.4, h + 0.15, z + 0.3 + r() * 0.4, true));
      } else if (d === 'lamp') {
        add(box(0.06, 0.9, 0.06, 0x3a3f4a, x + 0.5, h + 0.45, z + 0.5)); add(box(0.2, 0.12, 0.2, 0xffe680, x + 0.5, h + 0.92, z + 0.5, true));
      }
    }
    // 星・海
    if (S.decor === 'star') {
      var sr = rng(9);
      for (var si = 0; si < 60; si++) {
        var a2 = sr() * Math.PI * 2, e2 = sr() * 1.2 - 0.2, rr2 = 40 + sr() * 15;
        markerGroup.add(box(0.25, 0.25, 0.25, 0xffffff, W / 2 + Math.cos(a2) * Math.cos(e2) * rr2, Math.sin(e2) * rr2, D / 2 + Math.sin(a2) * Math.cos(e2) * rr2, true));
      }
    }
    if (S.water) {
      var wm = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshLambertMaterial({ color: S.water, transparent: true, opacity: 0.85 }));
      wm.userData.own = true; wm.rotation.x = -Math.PI / 2; wm.position.set(W / 2, Math.max(0.3, minH - 0.6), D / 2);
      markerGroup.add(wm);
    }
    // 雲（火山はけむり）
    var cr = rng(5);
    for (var i = 0; i < (S.clouds ? 14 : 6); i++) {
      if (S.decor === 'star' || skinName === 'cave' || skinName === 'library') break;
      var c = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: skinName === 'volcano' || skinName === 'factory' ? 0x6a5560 : 0xffffff, transparent: true, opacity: 0.85 }));
      c.scale.set(2 + cr() * 3, 0.5, 1.2 + cr() * 1.5);
      var a = cr() * Math.PI * 2, rr = 14 + cr() * 10;
      c.position.set(W / 2 + Math.cos(a) * rr, -3 + cr() * 14, D / 2 + Math.sin(a) * rr);
      markerGroup.add(c);
    }
  }

  /* ---------- ロボット ---------- */
  var RSKIN = {
    default: {
      carrier: { body: 0x3aa0ff, head: 0xeaf4ff, accent: 0xffb020, eye: 0x65f6ff },
      builder: { body: 0xffc93c, head: 0xeceff4, accent: 0x2b3140, eye: 0x65f6ff, hat: 0xff9f1c },
      weapon: { body: 0xff5a5f, head: 0xf1f4fb, accent: 0x2b3140, eye: 0xffe066 }
    },
    sakura: {
      carrier: { body: 0xff8fc7, head: 0xfff0f7, accent: 0xff4fa3, eye: 0xff6fb5, ribbon: 0xff4fa3 },
      builder: { body: 0xff9fd0, head: 0xfff0f7, accent: 0xb5487f, eye: 0xff6fb5, hat: 0xff6fb5, ribbon: 0xffffff },
      weapon: { body: 0xff6fae, head: 0xfff0f7, accent: 0xb5487f, eye: 0xffffff, ribbon: 0xffffff }
    },
    night: {
      carrier: { body: 0x2b2f3a, head: 0x3a3f4f, accent: 0xffd34d, eye: 0xffd34d },
      builder: { body: 0x2b2f3a, head: 0x3a3f4f, accent: 0xffd34d, eye: 0xffd34d, hat: 0xffd34d },
      weapon: { body: 0x2b2f3a, head: 0x3a3f4f, accent: 0xffd34d, eye: 0xff4d4d }
    },
    danboru: {
      carrier: { body: 0xc8955a, head: 0xd9a86c, accent: 0x8a5a2b, eye: 0x3a2400 },
      builder: { body: 0xc8955a, head: 0xd9a86c, accent: 0x8a5a2b, eye: 0x3a2400, hat: 0xb07a40 },
      weapon: { body: 0xc8955a, head: 0xd9a86c, accent: 0x8a5a2b, eye: 0xff5d73 }
    },
    panda: {
      carrier: { body: 0xffffff, head: 0xffffff, accent: 0x1b1b2a, eye: 0x1b1b2a, ribbon: 0x1b1b2a },
      builder: { body: 0xffffff, head: 0xffffff, accent: 0x1b1b2a, eye: 0x1b1b2a, hat: 0x1b1b2a, ribbon: 0x1b1b2a },
      weapon: { body: 0xffffff, head: 0xffffff, accent: 0x1b1b2a, eye: 0x1b1b2a, ribbon: 0x1b1b2a }
    },
    sushi: {
      carrier: { body: 0xff8a5c, head: 0xfdfdf6, accent: 0x1f3d2a, eye: 0x1f3d2a },
      builder: { body: 0xffd34d, head: 0xfdfdf6, accent: 0x1f3d2a, eye: 0x1f3d2a, hat: 0x1f3d2a },
      weapon: { body: 0xe8484f, head: 0xfdfdf6, accent: 0x1f3d2a, eye: 0x1f3d2a }
    },
    gold: {
      carrier: { body: 0xffd34d, head: 0xfff3c4, accent: 0xffffff, eye: 0x65f6ff },
      builder: { body: 0xffc21a, head: 0xfff3c4, accent: 0x8a5a00, eye: 0x65f6ff, hat: 0xffe680 },
      weapon: { body: 0xffbf1a, head: 0xfff3c4, accent: 0x8a5a00, eye: 0xff4d4d }
    }
  };
  function box(w, h, d, color, x, y, z, basic) {
    var m = new T.Mesh(BOX || (BOX = new T.BoxGeometry(1, 1, 1)), basic ? new T.MeshBasicMaterial({ color: color }) : new T.MeshLambertMaterial({ color: color }));
    m.scale.set(w, h, d); m.position.set(x, y, z);
    return m;
  }
  function makeRobot(type, skin) {
    var C = (RSKIN[skin] || RSKIN.default)[type] || RSKIN.default.carrier;
    var g = new T.Group(), body = new T.Group();
    g.add(body);
    // キャタピラ
    body.add(box(0.16, 0.2, 0.7, 0x2b3140, -0.27, 0.1, 0));
    body.add(box(0.16, 0.2, 0.7, 0x2b3140, 0.27, 0.1, 0));
    for (var i = -1; i <= 1; i++) { body.add(box(0.17, 0.06, 0.06, 0x596277, -0.27, 0.1, i * 0.22)); body.add(box(0.17, 0.06, 0.06, 0x596277, 0.27, 0.1, i * 0.22)); }
    body.add(box(0.46, 0.12, 0.6, 0x3b4252, 0, 0.22, 0));
    // 胴体
    body.add(box(0.56, 0.36, 0.5, C.body, 0, 0.45, 0));
    body.add(box(0.3, 0.12, 0.02, 0xbff3ff, 0, 0.47, -0.26, true));
    if (type === 'builder') {
      body.add(box(0.57, 0.06, 0.51, 0x2b3140, 0, 0.36, 0));
      body.add(box(0.57, 0.06, 0.51, 0x2b3140, 0, 0.52, 0));
    }
    if (type === 'weapon') {
      body.add(box(0.2, 0.2, 0.2, 0xffe066, 0, 0.47, -0.25, true));
      body.add(box(0.12, 0.12, 0.03, 0xff3b3b, 0, 0.47, -0.36, true));
    }
    // 頭
    var head = new T.Group(); head.position.set(0, 0.8, 0); body.add(head);
    head.add(box(0.44, 0.3, 0.38, C.head, 0, 0, 0));
    head.add(box(0.36, 0.14, 0.02, 0x1b2233, 0, 0.01, -0.2));
    head.add(box(0.07, 0.07, 0.02, C.eye, -0.08, 0.01, -0.212, true));
    head.add(box(0.07, 0.07, 0.02, C.eye, 0.08, 0.01, -0.212, true));
    if (type === 'builder') {
      var hat = new T.Mesh(new T.SphereGeometry(0.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: C.hat }));
      hat.userData.own = true; hat.position.y = 0.14; head.add(hat);
      head.add(box(0.56, 0.03, 0.5, C.hat, 0, 0.15, -0.03));
    } else if (type === 'weapon') {
      head.add(box(0.08, 0.1, 0.3, 0x3b4252, 0, 0.2, 0.02));
      head.add(box(0.06, 0.06, 0.06, 0xff3b3b, 0, 0.27, 0.1, true));
    } else {
      head.add(box(0.02, 0.16, 0.02, 0x9aa4b5, 0.12, 0.23, 0));
      var ball = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), new T.MeshBasicMaterial({ color: 0xff5d73 }));
      ball.userData.own = true; ball.position.set(0.12, 0.32, 0); head.add(ball);
    }
    if (C.ribbon) {
      head.add(box(0.12, 0.09, 0.05, C.ribbon, -0.09, 0.2, 0.05));
      head.add(box(0.12, 0.09, 0.05, C.ribbon, 0.09, 0.2, 0.05));
      head.add(box(0.06, 0.06, 0.06, shade(C.ribbon, 0.8), 0, 0.2, 0.05));
    }
    // 腕・道具
    var arm = new T.Group(); arm.position.set(0.33, 0.5, 0); body.add(arm);
    var muzzle = new T.Object3D();
    if (type === 'builder') {
      arm.add(box(0.08, 0.08, 0.3, C.accent, 0, 0, -0.12));
      arm.add(box(0.2, 0.12, 0.12, 0x596277, 0, 0, -0.3));
    } else if (type === 'weapon') {
      arm.position.set(0.36, 0.56, 0);
      arm.add(box(0.14, 0.14, 0.2, C.accent, 0, 0, 0));
      var barrel = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.42, 10), new T.MeshLambertMaterial({ color: 0x8a95a8 }));
      barrel.userData.own = true; barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0, -0.26); arm.add(barrel);
      arm.add(box(0.1, 0.1, 0.04, 0x65f6ff, 0, 0, -0.48, true));
      muzzle.position.set(0, 0, -0.5); arm.add(muzzle);
      body.add(box(0.12, 0.12, 0.16, C.accent, -0.36, 0.56, 0));
    } else {
      body.add(box(0.05, 0.04, 0.3, C.accent, -0.14, 0.3, -0.38));
      body.add(box(0.05, 0.04, 0.3, C.accent, 0.14, 0.3, -0.38));
      body.add(box(0.36, 0.05, 0.05, C.accent, 0, 0.3, -0.25));
    }
    if (type !== 'weapon') { muzzle.position.set(0, 0.5, -0.4); body.add(muzzle); }
    // 向きの矢印と影
    var arrow = new T.Mesh(new T.ConeGeometry(0.16, 0.26, 3), new T.MeshBasicMaterial({ color: 0xffe066 }));
    arrow.userData.own = true;
    arrow.rotation.x = -Math.PI / 2; arrow.scale.z = 0.25; arrow.position.set(0, 0.04, -0.62);
    g.add(arrow);
    var shadow = new T.Mesh(new T.CircleGeometry(0.34, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    shadow.userData.own = true; shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012;
    g.add(shadow);
    var slot = new T.Object3D(); slot.position.set(0, 0.52, -0.5); body.add(slot);
    return { group: g, body: body, head: head, arm: arm, slot: slot, muzzle: muzzle, type: type, carry: null, pos: { x: 0, y: 0, z: 0, d: 0 } };
  }
  function setRobotSkin(name) { robotSkin = name; }
  function setRobot(R, p) {
    R.pos = { x: p.x, y: p.y, z: p.z, d: p.d };
    R.group.position.set(p.x + 0.5, p.y, p.z + 0.5);
    R.group.rotation.y = -p.d * Math.PI / 2;
    R.group.visible = true;
    R.body.position.set(0, 0, 0); R.body.rotation.set(0, 0, 0);
  }

  /* ---------- 敵 ---------- */
  var ENEMY_LOOK = {
    normal: { c: 0x9b59ff }, swarm: { c: 0x63d35a, s: 0.62 }, armor: { c: 0x8a95a8, plate: 0x4a5366 },
    shield: { c: 0x4a7dff, shield: true }, heat: { c: 0xff6a2a, flame: true }, fly: { c: 0x6a3fa0, wing: true },
    mult: { c: 0x1fb5a8 }, split: { c: 0xa6e34a }, healer: { c: 0xffe1ef, cross: true }, chaser: { c: 0x2b2b38, eye: 0xff3b3b }, sapper: { c: 0xc07a2a, helmet: true }
  };
  function makeEnemy(e) {
    var L = ENEMY_LOOK[e.t] || ENEMY_LOOK.normal, s = (L.s || 0.85) * (e.small ? 0.7 : 1);
    var g = new T.Group(), body = new T.Group(); g.add(body);
    var b = new T.Group(); b.scale.set(s, s, s); body.add(b);
    b.add(box(0.62, 0.5, 0.56, L.c, 0, 0.34, 0));
    b.add(box(0.5, 0.1, 0.46, shade(L.c, 0.75), 0, 0.06, 0));
    b.add(box(0.14, 0.12, 0.14, shade(L.c, 0.6), -0.2, 0.06, -0.12));
    b.add(box(0.14, 0.12, 0.14, shade(L.c, 0.6), 0.2, 0.06, -0.12));
    if (e.t !== 'swarm') {
      b.add(box(0.14, 0.14, 0.02, 0xffffff, -0.13, 0.42, -0.285, true)); b.add(box(0.14, 0.14, 0.02, 0xffffff, 0.13, 0.42, -0.285, true));
      b.add(box(0.07, 0.07, 0.02, L.eye || 0x1b1b2a, -0.13, 0.4, -0.295, true)); b.add(box(0.07, 0.07, 0.02, L.eye || 0x1b1b2a, 0.13, 0.4, -0.295, true));
    } else {
      b.add(box(0.2, 0.2, 0.02, 0xffffff, 0, 0.4, -0.285, true)); b.add(box(0.1, 0.1, 0.02, 0x1b1b2a, 0, 0.38, -0.295, true));
    }
    b.add(box(0.06, 0.16, 0.06, shade(L.c, 0.7), -0.18, 0.66, 0)); b.add(box(0.06, 0.16, 0.06, shade(L.c, 0.7), 0.18, 0.66, 0));
    if (L.plate) { b.add(box(0.66, 0.12, 0.6, L.plate, 0, 0.5, 0)); b.add(box(0.66, 0.12, 0.6, L.plate, 0, 0.22, 0)); }
    if (L.shield) b.add(box(0.7, 0.56, 0.06, 0xffd34d, 0, 0.36, -0.36));
    if (L.flame) { b.add(box(0.22, 0.22, 0.22, 0xffd34d, 0, 0.72, 0, true)); b.add(box(0.12, 0.16, 0.12, 0xff3b1a, 0, 0.86, 0, true)); }
    if (L.wing) { b.add(box(0.36, 0.06, 0.3, shade(L.c, 0.8), -0.44, 0.44, 0.04)); b.add(box(0.36, 0.06, 0.3, shade(L.c, 0.8), 0.44, 0.44, 0.04)); body.position.y = 0.4; }
    if (L.helmet) {
      b.add(box(0.5, 0.12, 0.5, 0xffd34d, 0, 0.64, 0)); b.add(box(0.12, 0.08, 0.12, 0xfff2a8, 0, 0.66, -0.26, true));
      var pk = new T.Group(); pk.add(box(0.05, 0.5, 0.05, 0x7a4a20, 0, 0, 0)); pk.add(box(0.36, 0.07, 0.07, 0x9aa0aa, 0, 0.24, 0));
      pk.position.set(0.38, 0.4, -0.05); pk.rotation.z = -0.5; b.add(pk);
    }
    if (L.cross) { b.add(box(0.26, 0.08, 0.02, 0x2fc26a, 0, 0.22, -0.285, true)); b.add(box(0.08, 0.26, 0.02, 0x2fc26a, 0, 0.22, -0.285, true)); }
    var lb = makeLabel(hpText(e), '#3a1030', '#ffffff', 0.46);
    lb.position.set(0, 1.12, 0); g.add(lb);
    var shadow = new T.Mesh(new T.CircleGeometry(0.3, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    shadow.userData.own = true; shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
    g.position.set(e.x + 0.5, e.y, e.z + 0.5); g.rotation.y = -e.d * Math.PI / 2;
    markerGroup.add(g);
    return { group: g, body: body, label: lb, t: e.t, hp: e.hp, mult: e.mult, armor: e.armor, pos: { x: e.x, y: e.y, z: e.z, d: e.d } };
  }
  function hpText(e) {
    var s = '♥' + e.hp;
    if (e.armor) s += ' 🛡' + e.armor;
    if (e.mult) s += ' ×' + e.mult;
    return s;
  }
  function makeRock(rk) {
    var g = new T.Group();
    if (rk.target) {
      // 対戦の的：雪だるま・棒（チームの色）
      var tc = [0x3d8bff, 0xff5a5a][rk.owner || 0];
      if (rk.target === 'snowman') {
        var sm = new T.MeshLambertMaterial({ color: 0xffffff });
        var b1 = new T.Mesh(new T.SphereGeometry(0.34, 16, 12), sm); b1.userData.own = true; b1.position.y = 0.32; g.add(b1);
        var b2 = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), sm); b2.userData.own = true; b2.position.y = 0.78; g.add(b2);
        g.add(box(0.3, 0.06, 0.3, tc, 0, 1.0, 0)); g.add(box(0.2, 0.18, 0.2, tc, 0, 1.12, 0));
        g.add(box(0.05, 0.05, 0.05, 0x222222, -0.08, 0.84, -0.21, true)); g.add(box(0.05, 0.05, 0.05, 0x222222, 0.08, 0.84, -0.21, true));
        g.add(box(0.05, 0.05, 0.14, 0xff8a2a, 0, 0.76, -0.26));
      } else {
        g.add(box(0.12, 2.2, 0.12, 0x8a5a2a, 0, 1.1, 0));
        g.add(box(0.06, 0.5, 0.7, tc, 0, 1.9, 0.36, true));
        g.add(box(0.5, 0.16, 0.5, 0x6a6a6a, 0, 0.08, 0));
      }
      var tl = makeLabel(String(rk.hp), '#ffffff', tc === 0x3d8bff ? '#1a4a9a' : '#9a1a1a', 0.5);
      tl.position.set(0, rk.target === 'pole' ? 2.5 : 1.55, 0); g.add(tl);
      g.position.set(rk.x + 0.5, rk.y, rk.z + 0.5);
      markerGroup.add(g);
      return { group: g, label: tl, exact: false, target: rk.target, pos: { x: rk.x, y: rk.y, z: rk.z } };
    }
    if (rk.exact) {
      var mat = new T.MeshLambertMaterial({ color: 0x7fe9ff, emissive: 0x1a6a88, transparent: true, opacity: 0.92 });
      [[0, 0.42, 0, 0.36], [-0.2, 0.26, 0.1, 0.22], [0.22, 0.24, -0.08, 0.2]].forEach(function (c) {
        var m = new T.Mesh(new T.OctahedronGeometry(c[3]), mat); m.userData.own = true;
        m.scale.y = 1.6; m.position.set(c[0], c[1], c[2]); g.add(m);
      });
    } else {
      var m2 = new T.Mesh(BOX, MATS.rock); m2.scale.set(0.86, 0.8, 0.86); m2.position.y = 0.4; g.add(m2);
    }
    var lb = makeLabel(rk.hidden ? '？' : String(rk.hp), rk.exact ? (rk.hidden ? '#5a1d78' : '#0b5d78') : '#2a2630', '#ffffff', 0.5);
    lb.position.set(0, 1.12, 0); g.add(lb);
    g.position.set(rk.x + 0.5, rk.y, rk.z + 0.5);
    markerGroup.add(g);
    return { group: g, label: lb, exact: rk.exact, pos: { x: rk.x, y: rk.y, z: rk.z } };
  }
  function addMagmaMesh(x, y, z) {
    var k = x + ',' + y + ',' + z;
    if (magmaMeshes[k]) return magmaMeshes[k];
    var m = new T.Mesh(BOX, magmaMat); m.scale.set(1, 0.86, 1); m.position.set(x + 0.5, y + 0.43, z + 0.5);
    markerGroup.add(m); magmaMeshes[k] = m;
    return m;
  }

  /* ---------- カメラ ---------- */
  function fitCamera(snap) {
    if (!st || !camera) return;
    var minY = 99, maxY = 0;
    for (var k in blocks) { var y = +k.split(',')[1]; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    if (minY === 99) { minY = 0; maxY = 1; }
    cam.center.set(W / 2, (minY + maxY + 1) / 2, D / 2);
    var rad = Math.sqrt(W * W + D * D + Math.pow(maxY - minY + 1, 2)) / 2 + 0.6;
    var vf = camera.fov * Math.PI / 180 / 2;
    var hf = Math.atan(Math.tan(vf) * camera.aspect);
    var f = Math.min(vf, hf);
    cam.dist = rad / Math.sin(f);
    cam.follow = rad > 7 ? 0.6 : 0.3;
    cam.zoom = rad > 7 ? 0.72 : (titleMode ? 0.8 : 0.95);
    if (st.arena) { cam.zoom = 0.98; cam.follow = 0.2; } // じっせんモード：はじめは全体が見えるように
    if (titleMode) cam.center.y += rad * 0.55;
    if (snap) {
      cam.az = cam.azGoal = AZ0; cam.el = cam.elGoal = EL0; cam.uz = cam.uzGoal = 1;
      cam.pan.set(0, 0, 0); cam.panGoal.set(0, 0, 0);
      cam.target.copy(goalTarget());
    }
    kick(600);
  }
  function goalTarget() {
    var R = robots[focus];
    var rp = R ? new T.Vector3(R.group.position.x, R.group.position.y + 0.5, R.group.position.z) : cam.center.clone();
    return cam.center.clone().lerp(rp, titleMode ? 0 : cam.follow).add(cam.pan);
  }
  function snapAz(a) { return AZ0 + Math.round((a - AZ0) / (Math.PI / 2)) * (Math.PI / 2); }
  function rotate(dir) {
    cam.azGoal = snapAz(cam.azGoal) + dir * Math.PI / 2;
    kick(900);
  }
  function resetView() {
    cam.azGoal = snapAz(cam.az); cam.elGoal = EL0; cam.uzGoal = 1; cam.panGoal.set(0, 0, 0);
    kick(900);
  }
  function setInteractive(on) { interactive = on; }
  // ロボットの名札と、えらんでいるロボットの足もとの輪（どのプログラムがどのロボットか、わかるように）
  //   tags[rid] = { text, color } または null。build のたびにつけなおす
  var tagSpec = [], activeRids = [];
  function applyTags() {
    robots.forEach(function (R, i) {
      if (R.tag) { R.group.remove(R.tag); R.tag.material.map.dispose(); R.tag = null; }
      if (R.ring) { R.group.remove(R.ring); R.ring = null; }
      var t = tagSpec[i]; if (!t) return;
      var lb = makeLabel(t.text, t.color, '#ffffff', 0.5); lb.position.set(0, 2.15, 0); R.group.add(lb); R.tag = lb;
      var ring = new T.Mesh(new T.RingGeometry(0.38, 0.56, 28), new T.MeshBasicMaterial({ color: new T.Color(t.color), transparent: true, opacity: 0.95, side: T.DoubleSide, depthTest: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.renderOrder = 7; R.group.add(ring); R.ring = ring;
    });
    showActive();
  }
  function showActive() {
    robots.forEach(function (R, i) {
      var on = activeRids.indexOf(i) >= 0;
      if (R.ring) R.ring.visible = on;
      if (R.tag) R.tag.material.opacity = activeRids.length && !on ? 0.55 : 1;
    });
    kick(300);
  }
  function setRobotTags(tags) { tagSpec = tags || []; applyTags(); }
  function setActiveRobots(rids) { activeRids = rids || []; showActive(); }
  function setFocus(i) {
    if (i == null || !robots[i] || i === focus) { focus = i == null ? focus : i; return; }
    focus = i; if (cutaway) rebuildBlocks(); kick(900);
  }

  /* ---------- スワイプ・ピンチ ---------- */
  var ptrs = {}, gest = null, lastTap = 0;
  function nPtr() { return Object.keys(ptrs).length; }
  function pinchInfo() {
    var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]];
    return { d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  function startGesture() {
    var n = nPtr();
    if (n === 1) { var p = ptrs[Object.keys(ptrs)[0]]; gest = { mode: 'rot', x: p.x, y: p.y, moved: gest && gest.mode === 'pinch' ? 99 : 0, t: performance.now() }; }
    else if (n >= 2) { var q = pinchInfo(); gest = { mode: 'pinch', d: q.d, x: q.x, y: q.y, moved: 99 }; }
    else gest = null;
  }
  function bindGestures(cv) {
    cv.addEventListener('pointerdown', function (e) {
      if (!interactive) return;
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      startGesture();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!interactive || !ptrs[e.pointerId] || !gest) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (gest.mode === 'rot' && nPtr() === 1) {
        var dx = e.clientX - gest.x, dy = e.clientY - gest.y;
        gest.x = e.clientX; gest.y = e.clientY; gest.moved += Math.abs(dx) + Math.abs(dy);
        cam.az -= dx * 0.009; cam.azGoal = cam.az;
        cam.el = Math.max(0.3, Math.min(1.35, cam.el + dy * 0.006)); cam.elGoal = cam.el;
      } else if (gest.mode === 'pinch' && nPtr() >= 2) {
        var q = pinchInfo();
        cam.uz = Math.max(0.45, Math.min(2.2, cam.uz * gest.d / q.d)); cam.uzGoal = cam.uz;
        var k = cam.dist * cam.zoom * cam.uz * 0.0016;
        var mx = (q.x - gest.x) * k, my = (q.y - gest.y) * k;
        var rx = Math.cos(cam.az), rz = -Math.sin(cam.az), fx = -Math.sin(cam.az), fz = -Math.cos(cam.az);
        cam.pan.x += -mx * rx + my * fx; cam.pan.z += -mx * rz + my * fz;
        cam.panGoal.copy(cam.pan);
        gest.d = q.d; gest.x = q.x; gest.y = q.y;
      }
      kick(400);
    });
    function up(e) {
      if (!ptrs[e.pointerId]) return;
      delete ptrs[e.pointerId];
      var g = gest;
      if (nPtr() === 0) {
        if (g && g.mode === 'rot' && g.moved < 10) {
          var now = performance.now();
          if (now - lastTap < 320) { resetView(); lastTap = 0; } else { lastTap = now; pickCell(e); }
        } else if (g) { cam.azGoal = snapAz(cam.az); }
        gest = null;
        kick(900);
      } else startGesture();
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) {
      if (!interactive) return;
      e.preventDefault();
      cam.uz = cam.uzGoal = Math.max(0.45, Math.min(2.2, cam.uz * (1 + e.deltaY * 0.0012)));
      kick(400);
    }, { passive: false });
  }
  function updateCamera(dt) {
    var k = 1 - Math.pow(0.0015, dt);
    if (titleMode) cam.azGoal += dt * 0.12;
    cam.az += (cam.azGoal - cam.az) * k;
    cam.el += (cam.elGoal - cam.el) * k;
    cam.uz += (cam.uzGoal - cam.uz) * k;
    cam.pan.lerp(cam.panGoal, k);
    cam.target.lerp(goalTarget(), k);
    var d = cam.dist * cam.zoom * cam.uz;
    camera.position.set(
      cam.target.x + Math.sin(cam.az) * Math.cos(cam.el) * d,
      cam.target.y + Math.sin(cam.el) * d,
      cam.target.z + Math.cos(cam.az) * Math.cos(cam.el) * d
    );
    camera.lookAt(cam.target);
    return Math.abs(cam.azGoal - cam.az) > 0.002 || Math.abs(cam.elGoal - cam.el) > 0.002 || Math.abs(cam.uzGoal - cam.uz) > 0.002 || cam.pan.distanceTo(cam.panGoal) > 0.01;
  }
  /* ---------- タップしたマスをしらべる（ロボットから何マスかを数えて見せる） ---------- */
  var tapCb = null, tapGroup = null;
  function onTap(cb) { tapCb = cb; }
  function pickCell(e) {
    if (!tapCb || titleMode || !renderer) return;
    var cv = renderer.domElement, rect = cv.getBoundingClientRect();
    var v = new T.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    var rc = new T.Raycaster(); rc.setFromCamera(v, camera);
    var hits = rc.intersectObjects([blockGroup, markerGroup].concat(robots.map(function (r) { return r.group; })), true).filter(function (h) { return h.object.visible && !(h.object.isSprite); });
    if (!hits.length) return;
    var hp = hits[0].point, n = hits[0].face ? hits[0].face.normal.clone().transformDirection(hits[0].object.matrixWorld) : new T.Vector3(0, 1, 0);
    var x = Math.floor(hp.x - n.x * 0.02), z = Math.floor(hp.z - n.z * 0.02);
    if (x < 0 || z < 0 || x >= W || z >= D) return;
    tapCb(x, z);
  }
  function topAt(x, z) { var t = -1; for (var k in blocks) { var p = k.split(','); if (+p[0] === x && +p[2] === z && +p[1] > t) t = +p[1]; } return t; }
  function cellInfo(x, z) {
    var t = topAt(x, z), R = robots[focus], o = [];
    var at = function (g) { return g && Math.floor(g.position.x) === x && Math.floor(g.position.z) === z; };
    robots.forEach(function (r, i) { if (r.group.visible && r.pos && r.pos.x === x && r.pos.z === z) o.push(i === focus ? 'me' : 'robot'); });
    for (var k in enemies) if (enemies[k].pos ? enemies[k].pos.x === x && enemies[k].pos.z === z : at(enemies[k].group)) o.push('enemy');
    for (var k2 in rocks) if (at(rocks[k2].group)) o.push(rocks[k2].target ? 'vt' : rocks[k2].exact ? 'crystal' : 'rock');
    for (var k3 in coinObjs) if (at(coinObjs[k3])) o.push(coinObjs[k3].xmark ? 'treasure' : 'coin');
    goalObjs.forEach(function (g) { if (at(g)) o.push('goal'); });
    if (at(defendObj)) o.push('base');
    for (var k4 in cargoMeshes) if (at(cargoMeshes[k4])) o.push('cargo');
    return { x: x, z: z, top: t, block: t >= 0 ? blocks[x + ',' + t + ',' + z] : null, objs: o, robot: R && R.pos ? { x: R.pos.x, z: R.pos.z, y: R.pos.y, d: R.pos.d } : null };
  }
  // ロボットから、前へ f・右へ r マスを、数字つきで見せる
  function markTap(x, z, f, r, d) {
    clearTap();
    tapGroup = new T.Group(); fxGroup.add(tapGroup);
    var R = robots[focus], DXs = [0, 1, 0, -1], DZs = [-1, 0, 1, 0];
    var put = function (cx, cz, txt, col) {
      var y = topAt(cx, cz) + 1; if (y < 0) y = 0;
      var tile = new T.Mesh(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, depthWrite: false }));
      tile.rotation.x = -Math.PI / 2; tile.position.set(cx + 0.5, y + 0.03, cz + 0.5); tapGroup.add(tile);
      if (txt) { var lb = makeLabel(txt, '#ffffff', '#13204a', 0.38); lb.position.set(cx + 0.5, y + 0.45, cz + 0.5); tapGroup.add(lb); }
    };
    if (R && R.pos) {
      var cx = R.pos.x, cz = R.pos.z, sf = f < 0 ? -1 : 1, i;
      for (i = 1; i <= Math.abs(f); i++) { cx += DXs[d] * sf; cz += DZs[d] * sf; put(cx, cz, String(i), 0x3d8bff); }
      var rd = (d + 1) % 4, sr = r < 0 ? -1 : 1;
      for (i = 1; i <= Math.abs(r); i++) { cx += DXs[rd] * sr; cz += DZs[rd] * sr; put(cx, cz, String(i), 0xff9a3d); }
    }
    put(x, z, null, 0xffe066);
    kick(400);
  }
  function clearTap() { if (tapGroup) { fxGroup.remove(tapGroup); tapGroup = null; kick(200); } }
  function setCutaway(on) { cutaway = on; rebuildBlocks(); kick(300); }

  /* ---------- 描画ループ ---------- */
  var lastT = 0;
  function kick(ms) {
    var now = performance.now();
    aliveUntil = Math.max(aliveUntil, now + (ms || 300));
    if (!raf && renderer) { lastT = now; raf = requestAnimationFrame(loop); }
  }
  function loop(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    for (var i = anims.length - 1; i >= 0; i--) {
      var a = anims[i], p = Math.min(1, (now - a.t0) / a.dur);
      if (p < 0) continue;
      a.step(p);
      if (p >= 1) { anims.splice(i, 1); if (a.done) a.done(); }
    }
    for (var j = particles.length - 1; j >= 0; j--) {
      var q = particles[j];
      q.life -= dt;
      q.v.y -= 9 * dt * q.g;
      q.m.position.addScaledVector(q.v, dt);
      q.m.rotation.x += dt * 4; q.m.rotation.y += dt * 3;
      var s = Math.max(0.01, q.life / q.max) * q.s; q.m.scale.set(s, s, s);
      if (q.life <= 0) { fxGroup.remove(q.m); particles.splice(j, 1); }
    }
    goalObjs.forEach(function (go) { go.userData.gem.rotation.y += dt * 1.6; go.userData.gem.position.y = 1.15 + Math.sin(now / 400) * 0.08; });
    if (magmaMat) magmaMat.emissive.setRGB(1, 0.2 + Math.sin(now / 300) * 0.06, 0);
    var moving = updateCamera(dt);
    renderer.render(scene, camera);
    if (anims.length || particles.length || moving || titleMode || now < aliveUntil) raf = requestAnimationFrame(loop);
  }
  function tween(dur, step, delay) {
    return new Promise(function (res) {
      anims.push({ t0: performance.now() + (delay || 0), dur: Math.max(1, dur), step: step, done: res });
      kick(dur + (delay || 0) + 300);
    });
  }
  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  /* ---------- 効果 ---------- */
  function burst(x, y, z, color, n, opt) {
    opt = opt || {};
    for (var i = 0; i < n; i++) {
      var c = Array.isArray(color) ? color[i % color.length] : color;
      var m = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: c, emissive: opt.glow ? shade(c, 0.4) : 0 }));
      var s = opt.size || 0.14;
      m.scale.set(s, s, s); m.position.set(x, y, z);
      fxGroup.add(m);
      var a = Math.random() * Math.PI * 2, sp = (opt.speed || 2) * (0.5 + Math.random());
      particles.push({ m: m, v: new T.Vector3(Math.cos(a) * sp, (opt.up || 2.5) * (0.6 + Math.random()), Math.sin(a) * sp), life: opt.life || 0.8, max: opt.life || 0.8, s: s, g: opt.g == null ? 1 : opt.g });
    }
    kick(1200);
  }
  function celebrate() {
    var R = robots[focus] || robots[0];
    var p = R.group.position;
    burst(p.x, p.y + 1, p.z, [0xff5d73, 0xffd34d, 0x65f6ff, 0x7dff9a, 0xb48cff], 46, { speed: 2.6, up: 5, life: 1.6, size: 0.1, g: 0.7, glow: true });
    return Promise.all(robots.map(function (Q) {
      if (!Q.group.visible) return null;
      var y0 = Q.group.position.y, r0 = Q.group.rotation.y;
      return tween(700, function (q) {
        Q.group.position.y = y0 + Math.sin(q * Math.PI) * 0.7;
        Q.group.rotation.y = r0 + q * Math.PI * 2;
      });
    }));
  }
  function flash(obj) {
    var mats = [];
    obj.traverse(function (o) { if (o.material && o.material.emissive && o.material !== magmaMat) mats.push(o.material); });
    return tween(600, function (q) {
      var v = Math.sin(q * Math.PI * 4) > 0 ? 0x661111 : 0x000000;
      if (q >= 1) v = 0;
      mats.forEach(function (m) { m.emissive.setHex(v); });
    });
  }
  function flashRobot(rid) {
    var R = robots[rid == null ? focus : rid]; if (!R) return Promise.resolve();
    return Promise.all([flash(R.body), shake(R)]);
  }
  var qTex = null;
  function question(R) {
    if (!qTex) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 64;
      var g = cv.getContext('2d');
      g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill();
      g.lineWidth = 4; g.strokeStyle = '#7a4a00'; g.stroke();
      g.fillStyle = '#3a2400'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 32, 35);
      qTex = new T.CanvasTexture(cv); qTex.colorSpace = T.SRGBColorSpace;
    }
    var sp = new T.Sprite(new T.SpriteMaterial({ map: qTex, depthTest: false, transparent: true }));
    sp.renderOrder = 10;
    var p = R.group.position;
    sp.position.set(p.x, p.y + 1.45, p.z);
    fxGroup.add(sp);
    return tween(900, function (q) {
      var s = q < 0.2 ? q / 0.2 * 0.6 : 0.6;
      sp.scale.set(s, s, s);
      sp.position.y = p.y + 1.45 + q * 0.25;
      sp.material.opacity = q > 0.7 ? 1 - (q - 0.7) / 0.3 : 1;
    }).then(function () { fxGroup.remove(sp); });
  }
  function shake(R) {
    return tween(420, function (q) {
      R.body.position.x = Math.sin(q * Math.PI * 8) * 0.06 * (1 - q);
    });
  }

  /* ---------- 1ターンの再生 ---------- */
  function wp(p) { return { x: p.x + 0.5, y: p.y, z: p.z + 0.5 }; }
  function play(rec, speed) {
    var dur = 360 / (speed || 1), ps = [];
    (rec.acts || []).forEach(function (a) { var R = robots[a.rid]; if (R) ps.push(playAct(R, a, dur)); });
    var tDelay = rec.acts && rec.acts.length ? dur * 0.25 : 0;
    (rec.ev || []).forEach(function (ev) {
      if (ev.type === 'spawn') {
        var E0 = makeEnemy(ev.e); enemies[ev.e.id] = E0; E0.group.scale.set(0.01, 0.01, 0.01);
        ps.push(tween(dur * 0.5, function (q) { var s = Math.max(0.01, q); E0.group.scale.set(s, s, s); }).then(function () {
          burst(ev.e.x + 0.5, ev.e.y + 0.5, ev.e.z + 0.5, [0xb04dff, 0xffffff], 8, { speed: 1, up: 1.6, life: 0.5, size: 0.08, glow: true });
        }));
      } else if (ev.type === 'tshot') {
        ps.push(tween(dur * 0.3, function () {}, tDelay).then(function () { return playTurretShot(ev, dur); }));
      } else if (ev.type === 'rburn') {
        // マグマでロボットがこわれる
        ps.push(tween(dur * 0.6, function () {}, dur * 0.5).then(function () { burnRobot(ev.rid); }));
      } else if (ev.type === 'coinBurn') {
        ps.push(tween(dur * 0.5, function () {}, dur * 0.5).then(function () { var C = coinObjs[ev.id]; if (C) { var cp = C.position; burst(cp.x, cp.y + 0.4, cp.z, [0xff7a1a, 0x333333], 10, { speed: 1.2, up: 1.8, life: 0.6, size: 0.08 }); markerGroup.remove(C); delete coinObjs[ev.id]; } }));
      } else if (ev.type === 'tburn') {
        ps.push(tween(dur * 0.5, function () {}, dur * 0.5).then(function () { var Tm = turretObjs[ev.id]; if (Tm) { var tp = Tm.position; burst(tp.x, tp.y + 0.5, tp.z, [0xff7a1a, 0x333333], 14, { speed: 1.4, up: 2, life: 0.7, size: 0.1 }); markerGroup.remove(Tm); delete turretObjs[ev.id]; } }));
      } else if (ev.type === 'magma') {
        ps.push(tween(dur * 0.5, function () {}, dur * 0.3).then(function () {
          var m = addMagmaMesh(ev.x, ev.y, ev.z), s0 = 0.2;
          return tween(dur * 0.4, function (q) { var s = s0 + (1 - s0) * q; m.scale.set(s, 0.86 * s, s); });
        }));
      } else if (ev.type === 'cool') {
        // 流れたマグマが固まって岩になる
        ps.push(tween(dur * 0.4, function () {}, dur * 0.2).then(function () {
          ev.cells.forEach(function (c) {
            var ck = c.x + ',' + c.y + ',' + c.z, cm = magmaMeshes[ck];
            if (cm) { markerGroup.remove(cm); delete magmaMeshes[ck]; }
            blocks[ck] = 'cooled';
            burst(c.x + 0.5, c.y + 1, c.z + 0.5, [0xcfd3da, 0xffffff], 4, { speed: 0.6, up: 2.2, life: 0.7, size: 0.09 });
          });
          rebuildBlocks();
        }));
      }
    });
    (rec.tacts || []).forEach(function (ta) { ps.push(tween(dur * 0.25, function () {}, tDelay).then(function () { return playTurretAct(ta, dur); })); });
    var enDelay = rec.acts && rec.acts.length ? dur * 0.3 : 0;
    (rec.en || []).forEach(function (e) { ps.push(playEnemy(e, dur * 0.75, enDelay)); });
    return Promise.all(ps).then(function () {
      setGates(rec.turn + 1);
      var fx = [];
      (rec.en || []).forEach(function (e) {
        if (e.fail === 'enemyHit') robots.forEach(function (R) { if (R.pos.x === e.to.x && R.pos.z === e.to.z && R.pos.y === e.to.y) fx.push(flashRobot(robots.indexOf(R))); });
        if (e.fail === 'enemyReach' && defendObj) fx.push(flash(defendObj));
      });
      return Promise.all(fx);
    });
  }
  function playAct(R, a, dur) {
    var from = a.from, to = a.to || a.from, g = R.group, k = a.kind, promises = [];
    if (k === 'turn') {
      var a0 = -from.d * Math.PI / 2, dd = to.d - from.d;
      if (dd === 3) dd = -1; if (dd === -3) dd = 1;
      var a1 = a0 - dd * Math.PI / 2;
      promises.push(tween(dur * 0.8, function (p) { g.rotation.y = a0 + (a1 - a0) * ease(p); }));
    } else if ((k === 'move' || k === 'jump') && !a.fail && !a.warn) {
      var A = wp(from), B = wp({ x: to.x, y: from.y + (a.up || 0), z: to.z });
      var hop = k === 'jump' ? 0.55 : 0.06;
      promises.push(tween(dur, function (p) {
        var e = ease(p);
        g.position.set(A.x + (B.x - A.x) * e, A.y + (B.y - A.y) * e + Math.sin(p * Math.PI) * hop, A.z + (B.z - A.z) * e);
      }).then(function () {
        if (a.fall > 0) {
          var y0 = g.position.y, y1 = to.y;
          return tween(Math.max(120, dur * 0.45 * Math.sqrt(a.fall)), function (p) { g.position.y = y0 + (y1 - y0) * p * p; }).then(function () {
            burst(g.position.x, g.position.y + 0.05, g.position.z, MATS.colors.dirt, 6, { speed: 1, up: 1.2, life: 0.4, size: 0.08 });
          });
        }
      }));
    } else if (k === 'fallVoid') {
      var A2 = wp(from), M = wp(a.mid || to);
      promises.push(tween(dur, function (p) { g.position.set(A2.x + (M.x - A2.x) * p, A2.y, A2.z + (M.z - A2.z) * p); })
        .then(function () { var y0 = g.position.y; return tween(700, function (p) { g.position.y = y0 - p * p * 8; }); })
        .then(function () { g.visible = false; }));
    } else if (k === 'move' || k === 'jump') {
      // ぶつかる
      var dx = SIM.DX[from.d] * 0.28, dz = SIM.DZ[from.d] * 0.28, A3 = wp(from);
      promises.push(tween(dur * 0.9, function (p) {
        var s = Math.sin(p * Math.PI);
        g.position.set(A3.x + dx * s, A3.y + (k === 'jump' ? s * 0.4 : 0), A3.z + dz * s);
      }));
    } else if (k === 'pick' && a.events.some(function (ev) { return ev.type === 'pickJar'; })) {
      // マグマのつぼをくむ／つぼ置き場から持つ
      a.events.forEach(function (ev) {
        if (ev.type !== 'pickJar') return;
        if (ev.stock != null && jarLabel) setLabel(jarLabel, 'つぼ ' + ev.stock);
        var m = makeJar(); var start = new T.Vector3(ev.from.x + 0.5, ev.from.y + 0.4, ev.from.z + 0.5);
        m.position.copy(start); markerGroup.add(m);
        if (ev.cost) popText(start.x, start.y + 1, start.z, '-' + ev.cost + 'pt', '#5a2a2a', '#ffffff');
        promises.push(tween(dur, function (p) { var t = R.slot.getWorldPosition(new T.Vector3()); m.position.lerpVectors(start, t, ease(p)); m.position.y += Math.sin(p * Math.PI) * 0.3; }).then(function () { markerGroup.remove(m); R.slot.add(m); m.position.set(0, 0, 0); R.carry = m; }));
      });
    } else if (k === 'drop' && a.events.some(function (ev) { return ev.type === 'storeJar'; })) {
      a.events.forEach(function (ev) {
        if (ev.type !== 'storeJar') return;
        var m = R.carry; if (m) { R.slot.remove(m); R.carry = null; }
        if (jarLabel) setLabel(jarLabel, 'つぼ ' + ev.stock);
      });
    } else if (k === 'drop' && a.events.some(function (ev) { return ev.type === 'dropJar'; })) {
      a.events.forEach(function (ev) {
        if (ev.type !== 'dropJar') return;
        var m = R.carry; if (!m) return;
        var wpos = R.slot.getWorldPosition(new T.Vector3());
        R.slot.remove(m); markerGroup.add(m); m.position.copy(wpos); R.carry = null;
        var end = new T.Vector3(ev.to.x + 0.5, ev.to.y + 0.3, ev.to.z + 0.5), start = wpos.clone();
        promises.push(tween(dur * 0.6, function (p) { m.position.lerpVectors(start, end, ease(p)); m.rotation.z = p * 1.6; }).then(function () { markerGroup.remove(m); burst(end.x, end.y + 0.2, end.z, [0xff5a1a, 0xffd34d], 12, { speed: 1.2, up: 1.6, life: 0.5, size: 0.08, glow: true }); }));
      });
    } else if (k === 'pick' && a.events.some(function (ev) { return ev.type === 'pickTurret'; })) {
      a.events.forEach(function (ev) {
        if (ev.type !== 'pickTurret') return;
        var m = makeTurret(); m.scale.set(0.6, 0.6, 0.6);
        var start = new T.Vector3(ev.from.x + 0.5, ev.from.y + 0.94, ev.from.z + 0.5);
        m.position.copy(start); markerGroup.add(m);
        var dp = R.group.position; popText(start.x, start.y + 1, start.z, '-' + ev.cost + 'pt', '#5a2a2a', '#ffffff');
        promises.push(tween(dur, function (p) {
          var t = R.slot.getWorldPosition(new T.Vector3());
          m.position.lerpVectors(start, t, ease(p)); m.position.y += Math.sin(p * Math.PI) * 0.3;
        }).then(function () {
          markerGroup.remove(m); R.slot.add(m); m.position.set(0, -0.2, 0); m.rotation.y = 0; R.carry = m;
        }));
      });
    } else if (k === 'drop' && a.events.some(function (ev) { return ev.type === 'dropTurret' || ev.type === 'turretVoid'; })) {
      a.events.forEach(function (ev) {
        if (ev.type !== 'dropTurret' && ev.type !== 'turretVoid') return;
        var m = R.carry; if (!m) return;
        var wpos = R.slot.getWorldPosition(new T.Vector3());
        R.slot.remove(m); markerGroup.add(m); m.position.copy(wpos); R.carry = null;
        var mid = new T.Vector3(ev.to.x + 0.5, from.y, ev.to.z + 0.5), start = wpos.clone();
        promises.push(tween(dur * 0.7, function (p) {
          m.position.lerpVectors(start, mid, ease(p)); var s = 0.6 + 0.4 * p; m.scale.set(s, s, s);
        }).then(function () {
          var y0 = m.position.y, y1 = ev.type === 'dropTurret' ? ev.to.y : y0 - 8;
          var after = function () {
            if (ev.type === 'turretVoid') { m.visible = false; return; }
            turretObjs[ev.id] = m; m.userData.head.rotation.y = -(ev.d || 0) * Math.PI / 2;
            if (ev.prog) { var lp = box(0.16, 0.16, 0.16, 0x65f6ff, 0, 1.0, 0, true); m.add(lp); }
            burst(ev.to.x + 0.5, ev.to.y + 0.3, ev.to.z + 0.5, [0x8aa0c8, 0xffd34d], 8, { speed: 1, up: 1.6, life: 0.5, size: 0.08 });
          };
          if (Math.abs(y1 - y0) < 0.01) { after(); return; }
          return tween(ev.type === 'dropTurret' ? Math.max(100, dur * 0.4 * Math.sqrt(y0 - y1)) : 700, function (p) { m.position.y = y0 + (y1 - y0) * p * p; }).then(after);
        }));
      });
    } else if (k === 'pick') {
      a.events.forEach(function (ev) {
        if (ev.type !== 'pick') return;
        var m = cargoMeshes[ev.id];
        var start = m.position.clone();
        promises.push(tween(dur, function (p) {
          var t = R.slot.getWorldPosition(new T.Vector3());
          m.position.lerpVectors(start, t, ease(p));
          m.position.y += Math.sin(p * Math.PI) * 0.3;
          var s = 0.72 - 0.14 * p; m.scale.set(s, s, s);
        }).then(function () {
          markerGroup.remove(m); R.slot.add(m); m.position.set(0, 0, 0); R.carry = m;
          m.rotation.y = 0; m.scale.set(0.58, 0.58, 0.58);
        }));
      });
    } else if (k === 'drop') {
      a.events.forEach(function (ev) {
        if (ev.type !== 'drop' && ev.type !== 'dropVoid') return;
        var m = cargoMeshes[ev.id];
        var wpos = R.slot.getWorldPosition(new T.Vector3());
        R.slot.remove(m); markerGroup.add(m); m.position.copy(wpos); m.rotation.y = 0;
        R.carry = null;
        var mid = new T.Vector3(ev.to.x + 0.5, from.y + 0.36, ev.to.z + 0.5);
        var start = wpos.clone();
        promises.push(tween(dur * 0.7, function (p) {
          m.position.lerpVectors(start, mid, ease(p));
          var s = 0.58 + 0.14 * p; m.scale.set(s, s, s);
        }).then(function () {
          var y0 = m.position.y;
          var y1 = ev.type === 'drop' ? ev.to.y + 0.36 : y0 - 8;
          if (Math.abs(y1 - y0) < 0.01) return;
          return tween(ev.type === 'drop' ? Math.max(100, dur * 0.4 * Math.sqrt(y0 - y1)) : 700, function (p) { m.position.y = y0 + (y1 - y0) * p * p; })
            .then(function () { if (ev.type === 'dropVoid') m.visible = false; });
        }));
      });
    } else if (k === 'place' || k === 'dig') {
      swingArm(R, dur);
      a.events.forEach(function (ev) {
        if (ev.type === 'place') {
          var tmp = new T.Mesh(BOX, MATS.placed);
          tmp.position.set(ev.x + 0.5, ev.y + 0.5, ev.z + 0.5); tmp.scale.set(0.01, 0.01, 0.01);
          fxGroup.add(tmp);
          promises.push(tween(dur * 0.8, function (p) { var s = Math.min(1, 1.15 * Math.sin(p * Math.PI * 0.62) / Math.sin(Math.PI * 0.62)); tmp.scale.set(s, s, s); }, dur * 0.2).then(function () {
            fxGroup.remove(tmp);
            blocks[ev.x + ',' + ev.y + ',' + ev.z] = 'placed'; rebuildBlocks();
            ghosts.forEach(function (gh) { if (gh.x === ev.x && gh.y === ev.y && gh.z === ev.z) gh.mesh.visible = false; });
            burst(ev.x + 0.5, ev.y + 1, ev.z + 0.5, 0xffe9a0, 5, { speed: 1, up: 1.5, life: 0.45, size: 0.07, glow: true });
          }));
        } else if (ev.type === 'unmagma') {
          var mk = ev.x + ',' + ev.y + ',' + ev.z, mm = magmaMeshes[mk];
          if (mm) { markerGroup.remove(mm); delete magmaMeshes[mk]; burst(ev.x + 0.5, ev.y + 1, ev.z + 0.5, [0x9aa0aa, 0xffffff], 10, { speed: 1, up: 2.5, life: 0.8, size: 0.1 }); }
        } else if (ev.type === 'dig') {
          promises.push(tween(dur * 0.45, function () {}, dur * 0.25).then(function () {
            delete blocks[ev.x + ',' + ev.y + ',' + ev.z]; rebuildBlocks();
            burst(ev.x + 0.5, ev.y + 0.5, ev.z + 0.5, MATS.colors[ev.block] || 0x8b5a2b, 14, { speed: 1.8, up: 2.6, life: 0.7, size: 0.13 });
          }));
        } else if (ev.type === 'cargoFall') {
          var m = cargoMeshes[ev.id];
          promises.push(tween(dur * 0.6, function (p) { m.position.y = ev.from.y + 0.36 + (ev.to.y - ev.from.y) * p * p; }, dur * 0.5));
        }
      });
    } else if (k === 'attack') {
      promises.push(playAttack(R, a, dur));
    } else if (k === 'say' || k === 'write') {
      var hp2 = R.group.position;
      if (a.value != null) popText(hp2.x, hp2.y + 1.35, hp2.z, (k === 'say' ? '「' + a.value + '」' : numText(a.value, true)), '#ffffff', '#1a2240');
      promises.push(tween(dur, function (p) { R.head.rotation.x = -Math.sin(p * Math.PI) * 0.2; }));
      a.events.forEach(function (ev) {
        if (ev.type === 'say') {
          var D0 = doorObjs[ev.id];
          if (D0) {
            setLabel(D0.label, ev.ans === 0 ? 'あたり！' : (ev.ans > 0 ? 'もっと大きい ↑' : 'もっと小さい ↓') + ' あと' + ev.left + '回', ev.ans === 0 ? '#2fae6a' : '#1e2e66');
          }
        } else if (ev.type === 'doorOpen') {
          promises.push(tween(dur * 0.5, function () {}, dur * 0.5).then(function () {
            delete blocks[ev.x + ',' + ev.y + ',' + ev.z]; delete blocks[ev.x + ',' + (ev.y + 1) + ',' + ev.z]; rebuildBlocks();
            burst(ev.x + 0.5, ev.y + 1, ev.z + 0.5, [0xffd34d, 0x65f6ff, 0xffffff], 24, { speed: 2, up: 3, life: 0.9, size: 0.1, glow: true });
          }));
        } else if (ev.type === 'write') {
          var P0 = panelObjs[ev.id];
          if (P0) setLabel(P0.label, numText(ev.v, true), ev.ok ? '#2fae6a' : '#c0392b');
          if (ev.ok) { var pp = P0.label.position; burst(pp.x, pp.y - 0.6, pp.z, [0x7dff9a, 0xffffff], 10, { speed: 1, up: 2, life: 0.6, size: 0.08, glow: true }); }
        }
      });
    } else if (k === 'swap') {
      swingArm(R, dur);
      a.events.forEach(function (ev) {
        if (ev.type !== 'swap') return;
        var ma = cargoMeshes[ev.a], mb = cargoMeshes[ev.b];
        var A0 = ma.position.clone(), B0 = mb.position.clone();
        promises.push(tween(dur, function (p) {
          var q = ease(p);
          ma.position.lerpVectors(A0, B0, q); ma.position.y = A0.y + Math.sin(p * Math.PI) * 0.6;
          mb.position.lerpVectors(B0, A0, q); mb.position.y = B0.y + Math.sin(p * Math.PI) * 0.3;
        }));
      });
    } else if (k === 'wd') {
      a.events.forEach(function (ev) {
        if (ev.type !== 'wd') return;
        var A4 = wp(ev.from), B4 = wp(ev.to);
        burst(A4.x, A4.y + 0.5, A4.z, [0xb48cff, 0xff7ac8, 0xffffff], 16, { speed: 1.2, up: 1.5, life: 0.6, size: 0.09, glow: true });
        promises.push(tween(dur * 0.4, function (p) { var s3 = 1 - p; g.scale.set(s3, s3, s3); }).then(function () {
          g.position.set(B4.x, B4.y, B4.z);
          burst(B4.x, B4.y + 0.5, B4.z, [0xb48cff, 0xff7ac8, 0xffffff], 16, { speed: 1.2, up: 1.5, life: 0.6, size: 0.09, glow: true });
          return tween(dur * 0.4, function (p) { g.scale.set(p, p, p); });
        }).then(function () { g.scale.set(1, 1, 1); }));
      });
    } else if (k === 'wait') {
      promises.push(tween(dur, function (p) { R.head.position.y = 0.8 + Math.sin(p * Math.PI) * 0.04; }));
    } else if (k === 'stunned') {
      // しびれている
      var sp0 = g.position.clone();
      burst(sp0.x, sp0.y + 1.2, sp0.z, [0xffe066, 0xffffff], 4, { speed: 0.6, up: 0.6, life: 0.4, size: 0.06, glow: true });
      promises.push(tween(dur, function (p) { g.position.x = sp0.x + Math.sin(p * Math.PI * 8) * 0.05 * (1 - p); }).then(function () { g.position.x = sp0.x; }));
    } else {
      promises.push(tween(dur * 0.6, function (p) { R.head.rotation.y = Math.sin(p * Math.PI * 2) * 0.3; }));
    }
    // 実践モード：コイン・ブロックを買う
    a.events.forEach(function (ev) {
      if (ev.type === 'dig') {
        for (var cid in coinObjs) { var cx = coinObjs[cid]; if (cx.xmark && Math.floor(cx.position.x) === ev.x && Math.floor(cx.position.z) === ev.z) { markerGroup.remove(cx.xmark); cx.xmark = null; } }
      }
      if (ev.type === 'coin') {
        var C0 = coinObjs[ev.id]; if (!C0) return;
        if (C0.xmark) { markerGroup.remove(C0.xmark); C0.xmark = null; }
        promises.push(tween(dur * 0.4, function () {}, dur * 0.6).then(function () {
          delete coinObjs[ev.id];
          var cp = C0.position;
          burst(cp.x, cp.y + 0.5, cp.z, [0xffd34d, 0xffffff], 10, { speed: 1.2, up: 2.4, life: 0.6, size: 0.08, glow: true });
          popText(cp.x, cp.y + 1.2, cp.z, '+' + ev.val, ev.team != null ? (ev.team ? '#ff5a5a' : '#3d8bff') : '#ffd34d', ev.team != null ? '#ffffff' : '#3a2400');
          return tween(dur * 0.5, function (q) { C0.position.y = cp.y + q * 0.8; var s = 1 - q; C0.scale.set(s, s, s); }).then(function () { markerGroup.remove(C0); });
        }));
      } else if (ev.type === 'buy') {
        var bp = R.group.position; popText(bp.x, bp.y + 1.5, bp.z, '-' + ev.cost + 'pt', '#5a2a2a', '#ffffff');
      }
    });
    // スイッチ
    a.events.forEach(function (ev) {
      if (ev.type !== 'switch') return;
      var sw = switchMeshes[ev.i];
      promises.push(tween(dur * 0.4, function () {}, dur * 0.6).then(function () {
        sw.userData.btn.material.color.setHex(0x4dff9a); sw.userData.btn.material.emissive.setHex(0x0f5a2e);
        sw.userData.btn.position.y = 0.06;
        burst(sw.position.x, sw.position.y + 0.3, sw.position.z, [0x7dff9a, 0xffffff], 10, { speed: 1.2, up: 2.2, life: 0.6, size: 0.08, glow: true });
      }));
    });
    return Promise.all(promises).then(function () {
      R.pos = { x: to.x, y: to.y, z: to.z, d: to.d };
      if (k !== 'fallVoid') { g.position.set(to.x + 0.5, to.y, to.z + 0.5); g.rotation.y = -to.d * Math.PI / 2; }
      if (cutaway && robots[focus] === R) rebuildBlocks();
      if (a.broken) { burnRobot(robots.indexOf(R)); return; }
      if (a.fail && k !== 'fallVoid') return Promise.all([shake(R), flash(R.body)]);
      if (a.warn) { question(R); return shake(R); }
    });
  }
  function swingArm(R, dur) {
    var a = R.arm;
    tween(dur, function (p) { a.rotation.x = -Math.sin(p * Math.PI) * 1.1; });
    var b = R.body;
    tween(dur, function (p) { b.rotation.x = -Math.sin(p * Math.PI) * 0.12; });
  }
  var beamGeo = null;
  function playAttack(R, a, dur) {
    var ev = null;
    a.events.forEach(function (e) { if (e.type === 'beam') ev = e; });
    var p0 = R.muzzle.getWorldPosition(new T.Vector3());
    var hp = R.group.position;
    if (!(st && st.vs)) popText(hp.x, hp.y + 1.35, hp.z, '⚡' + (a.energy || 0), '#ffe066', '#3a2400');
    if (!ev) { return tween(dur * 0.6, function (p) { R.arm.rotation.x = -Math.sin(p * Math.PI) * 0.3; }); }
    var dist = ev.dist || 1, dx = SIM.DX[a.from.d], dz = SIM.DZ[a.from.d];
    var tx = a.from.x + 0.5 + dx * dist, tz = a.from.z + 0.5 + dz * dist, ty = a.from.y + 0.5;
    var len = Math.max(0.2, Math.hypot(tx - p0.x, tz - p0.z));
    if (!beamGeo) beamGeo = new T.BoxGeometry(1, 1, 1);
    var col = a.warn === 'noPower' ? 0x888888 : (ev.bounce || ev.blocked ? 0xff9a3d : (a.energy >= 10 ? 0x65f6ff : 0xffe066));
    if (st && st.vs === 'snow') col = 0xffffff;
    var beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    var w = a.warn === 'noPower' ? 0.04 : Math.min(0.32, 0.08 + (a.energy || 0) * 0.012);
    beam.position.set((p0.x + tx) / 2, p0.y, (p0.z + tz) / 2);
    beam.scale.set(dx ? len : w, w, dz ? len : w);
    fxGroup.add(beam);
    var recoil = tween(dur * 0.5, function (p) { R.body.position.z = Math.sin(p * Math.PI) * 0.08; R.body.rotation.y = 0; });
    var shot = tween(dur * 0.7, function (p) {
      beam.material.opacity = p < 0.3 ? 0.95 : 0.95 * (1 - (p - 0.3) / 0.7);
      var s = 1 + Math.sin(p * Math.PI) * 0.4; beam.scale.y = w * s;
    }).then(function () { fxGroup.remove(beam); beam.material.dispose(); });
    var hit = tween(dur * 0.25, function () {}, dur * 0.2).then(function () {
      if (!ev.kind) { burst(tx, ty, tz, [0xffffff, col], 5, { speed: 0.8, up: 0.8, life: 0.3, size: 0.06, glow: true }); return; }
      if (ev.kind === 'wall') {
        delete blocks[ev.x + ',' + ev.y + ',' + ev.z]; rebuildBlocks();
        burst(ev.x + 0.5, ev.y + 0.5, ev.z + 0.5, [0xffffff, 0xdfefff], 14, { speed: 1.8, up: 2.4, life: 0.6, size: 0.12 });
        return;
      }
      if (ev.kind === 'robot') {
        var RB = robots[ev.id]; if (!RB) return;
        var rp = RB.group.position;
        burst(rp.x, rp.y + 0.7, rp.z, ev.stun != null ? [0xffe066, 0xffffff] : [0xff9a3d, 0xffffff], 12, { speed: 1.6, up: 1.8, life: 0.5, size: 0.08, glow: true });
        popText(rp.x, rp.y + 1.5, rp.z, ev.stun != null ? 'しびれた！' : '✕', ev.stun != null ? '#ffe066' : '#ff5d73', '#2a2a2a');
        flash(RB.body);
        return;
      }
      var obj = ev.kind === 'rock' ? rocks[ev.id] : enemies[ev.id];
      if (!obj) return;
      var op = obj.group.position;
      if ((ev.bounce || ev.blocked) && ev.ans == null) {
        burst(tx, ty, tz, [0xff9a3d, 0xffffff], 10, { speed: 1.6, up: 1.6, life: 0.4, size: 0.07, glow: true });
        popText(op.x, op.y + 1.4, op.z, '✕', '#ff5d73', '#ffffff');
        return tween(dur * 0.4, function (p) { obj.group.position.x = op.x + Math.sin(p * Math.PI * 6) * 0.04 * (1 - p); });
      }
      if (ev.dmg) popText(op.x, op.y + 1.4, op.z, '−' + ev.dmg, '#ff5d73', '#ffffff');
      if (ev.ans != null && ev.bounce) {
        popText(op.x, op.y + 1.8, op.z, ev.ans > 0 ? 'もっと大きい ↑' : 'もっと小さい ↓', '#5a1d78', '#ffffff');
        setLabel(obj.label, '？ あと' + ev.left + '回');
        burst(tx, ty, tz, [0xb48cff, 0xffffff], 8, { speed: 1.2, up: 1.4, life: 0.4, size: 0.07, glow: true });
        return;
      }
      if (ev.kind === 'rock') {
        setLabel(obj.label, String(ev.hp));
        if (ev.killed && obj.target) {
          // 雪だるま・棒がたおれる
          var tg0 = obj.group;
          burst(op.x, op.y + 0.8, op.z, [0xffffff, 0xdfefff], 22, { speed: 2, up: 2.6, life: 0.8, size: 0.12 });
          return tween(dur * 0.8, function (p) { tg0.rotation.z = p * Math.PI / 2; tg0.position.y = op.y - p * 0.2; }).then(function () { markerGroup.remove(tg0); delete rocks[ev.id]; });
        }
        if (ev.killed) {
          burst(op.x, op.y + 0.45, op.z, obj.exact ? [0x7fe9ff, 0xffffff, 0xb48cff] : [0x6d6874, 0x9a94a2, 0x3c3842], 22, { speed: 2.2, up: 3, life: 0.9, size: 0.13, glow: obj.exact });
          markerGroup.remove(obj.group); delete rocks[ev.id];
          if (ev.pts) popText(op.x, op.y + 1.3, op.z, '+' + ev.pts, '#ffd34d', '#3a2400');
        }
      } else {
        obj.hp = ev.hp; setLabel(obj.label, hpText({ hp: ev.hp, armor: obj.armor, mult: obj.mult }));
        flash(obj.body);
        if (ev.killed) killEnemyMesh(ev.id, dur);
        if (ev.pts) { var kp = obj.group.position; popText(kp.x, kp.y + 1.3, kp.z, '+' + ev.pts, '#ffd34d', '#3a2400'); }
        (ev.spawn || []).forEach(function (s) { enemies[s.id] = makeEnemy({ t: 'split', x: s.x, y: s.y, z: s.z, d: s.d, hp: s.hp, small: true }); burst(s.x + 0.5, s.y + 0.4, s.z + 0.5, 0xa6e34a, 6, { speed: 1, up: 1.5, life: 0.4, size: 0.08 }); });
      }
    });
    return Promise.all([recoil, shot, hit]);
  }
  function playTurretAct(a, dur) {
    var T0 = turretObjs[a.tid]; if (!T0) return Promise.resolve();
    var hd = T0.userData.head;
    if (a.kind === 'turn') {
      var a0 = -a.from.d * Math.PI / 2, dd = a.to.d - a.from.d;
      if (dd === 3) dd = -1; if (dd === -3) dd = 1;
      var a1 = a0 - dd * Math.PI / 2;
      return tween(dur * 0.7, function (p) { hd.rotation.y = a0 + (a1 - a0) * ease(p); });
    }
    if (a.kind !== 'attack') return tween(dur * 0.5, function (p) { hd.position.y = 0.78 + Math.sin(p * Math.PI) * 0.04; });
    var ev = a.events[0] || { dist: 5 };
    var dx = SIM.DX[a.from.d], dz = SIM.DZ[a.from.d];
    var E = ev.kind === 'enemy' ? enemies[ev.id] : ev.kind === 'rock' ? rocks[ev.id] : null;
    var to = { x: a.from.x + dx * ev.dist, y: a.from.y, z: a.from.z + dz * ev.dist };
    return playTurretShot({ tid: a.tid, eid: ev.kind === 'enemy' ? ev.id : -1, rid: ev.kind === 'rock' ? ev.id : -1, from: a.from, to: to, hp: ev.hp, pts: ev.pts, killed: ev.killed, miss: !ev.kind, bounce: ev.bounce || ev.blocked, kind: ev.kind, obj: E }, dur);
  }
  function playTurretShot(ev, dur) {
    var T0 = turretObjs[ev.tid], E = ev.obj !== undefined ? ev.obj : enemies[ev.eid];
    if (T0) T0.userData.head.rotation.y = Math.atan2(-(ev.to.x - ev.from.x), -(ev.to.z - ev.from.z));
    var A = new T.Vector3(ev.from.x + 0.5, ev.from.y + 0.8, ev.from.z + 0.5);
    var B = E ? E.group.position.clone().add(new T.Vector3(0, 0.4, 0)) : new T.Vector3(ev.to.x + 0.5, ev.to.y + 0.4, ev.to.z + 0.5);
    var len = A.distanceTo(B);
    var m = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1, 6), new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    m.position.copy(A).lerp(B, 0.5); m.scale.set(1, len, 1);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    fxGroup.add(m);
    return tween(dur * 0.35, function (q) { m.material.opacity = 0.9 * (1 - q); }).then(function () {
      fxGroup.remove(m);
      burst(B.x, B.y, B.z, [0xffe066, 0xffffff], 5, { speed: 1, up: 1.2, life: 0.35, size: 0.06, glow: true });
      if (ev.miss || ev.bounce) return;
      if (ev.kind === 'rock') {
        if (E) setLabel(E.label, String(ev.hp));
        if (ev.killed && E) { burst(B.x, B.y, B.z, [0x6d6874, 0x9a94a2, 0xffffff], 18, { speed: 2, up: 3, life: 0.8, size: 0.12 }); markerGroup.remove(E.group); delete rocks[ev.rid]; }
      } else if (E) { E.hp = ev.hp; setLabel(E.label, hpText({ hp: ev.hp, armor: E.armor, mult: E.mult })); flash(E.body); }
      if (ev.pts) popText(B.x, B.y + 0.8, B.z, '+' + ev.pts, '#ffd34d', '#3a2400');
      if (ev.killed && ev.kind !== 'rock') killEnemyMesh(ev.eid, dur);
    });
  }
  function killEnemyMesh(id, dur) {
    var E = enemies[id]; if (!E) return;
    delete enemies[id];
    var p = E.group.position, L = ENEMY_LOOK[E.t] || ENEMY_LOOK.normal;
    burst(p.x, p.y + 0.4, p.z, [L.c, 0xffffff, 0xffd34d], 20, { speed: 2.2, up: 3, life: 0.8, size: 0.12, glow: true });
    tween(dur * 0.8, function (q) { var s = 1 - q; E.group.scale.set(s, s, s); E.group.rotation.y += 0.2; }).then(function () { markerGroup.remove(E.group); });
  }
  function playEnemy(e, dur, delay) {
    var E = enemies[e.id]; if (!E) return Promise.resolve();
    var g = E.group, from = e.from, to = e.to || e.from, ps = [];
    var a0 = -from.d * Math.PI / 2, dd = to.d - from.d;
    if (dd === 3) dd = -1; if (dd === -3) dd = 1; if (dd === 2 || dd === -2) dd = 2;
    var a1 = a0 - dd * Math.PI / 2;
    if (e.kind === 'turn' || e.kind === 'stay') {
      if (dd) ps.push(tween(dur * 0.8, function (p) { g.rotation.y = a0 + (a1 - a0) * ease(p); }, delay));
      else ps.push(tween(dur, function (p) { E.body.position.y = (ENEMY_LOOK[E.t] && ENEMY_LOOK[E.t].wing ? 0.4 : 0) + Math.abs(Math.sin(p * Math.PI)) * 0.04; }, delay));
    } else {
      var A = wp(from), B = wp(to), up = e.kind === 'climb' ? 0.5 : 0.12;
      ps.push(tween(dur, function (p) {
        var q = ease(p);
        g.rotation.y = a0 + (a1 - a0) * Math.min(1, p * 3);
        var yy = e.kind === 'fall' ? (p < 0.6 ? A.y : A.y + (B.y - A.y) * ((p - 0.6) / 0.4) * ((p - 0.6) / 0.4)) : A.y + (B.y - A.y) * q;
        g.position.set(A.x + (B.x - A.x) * q, yy + Math.sin(p * Math.PI) * up, A.z + (B.z - A.z) * q);
      }, delay).then(function () {
        if (e.kind === 'fallVoid') return tween(600, function (p) { g.position.y = B.y - p * p * 8; }).then(function () { g.visible = false; delete enemies[e.id]; });
      }));
    }
    (e.events || []).forEach(function (ev) {
      if (ev.type === 'burn') {
        ps.push(tween(dur * 0.3, function () {}, delay + dur * 0.7).then(function () {
          var p = g.position; burst(p.x, p.y + 0.3, p.z, [0xff7a1a, 0xffd34d], 10, { speed: 1.2, up: 2.4, life: 0.6, size: 0.09, glow: true });
          setLabel(E.label, hpText({ hp: ev.hp, armor: E.armor, mult: E.mult }));
          return flash(E.body);
        }));
      } else if (ev.type === 'die') {
        ps.push(tween(dur * 0.3, function () {}, delay + dur).then(function () { if (ev.pts) { var dp = g.position; popText(dp.x, dp.y + 1.3, dp.z, '+' + ev.pts, '#ffd34d', '#3a2400'); } killEnemyMesh(e.id, dur); }));
      } else if (ev.type === 'ebreak') {
        // 工兵がかべをこわす
        ps.push(tween(dur * 0.5, function (p) { E.body.rotation.x = -Math.sin(p * Math.PI) * 0.5; }, delay).then(function () {
          delete blocks[ev.x + ',' + ev.y + ',' + ev.z]; rebuildBlocks();
          burst(ev.x + 0.5, ev.y + 0.5, ev.z + 0.5, MATS.colors[ev.block] || 0x8b5a2b, 14, { speed: 1.8, up: 2.6, life: 0.7, size: 0.13 });
        }));
      } else if (ev.type === 'heal') {
        var O = enemies[ev.id];
        if (O) { var op = O.group.position; popText(op.x, op.y + 1.4, op.z, '+' , '#2fc26a', '#ffffff'); setLabel(O.label, hpText({ hp: ev.hp, armor: O.armor, mult: O.mult })); }
      }
    });
    return Promise.all(ps).then(function () {
      if (enemies[e.id]) { g.position.set(to.x + 0.5, to.y, to.z + 0.5); g.rotation.y = -to.d * Math.PI / 2; E.pos = to; }
    });
  }

  function stopTitle() { titleMode = false; }
  function getRobotPos(i) { var R = robots[i == null ? focus : i]; return R ? R.pos : { x: 0, y: 0, z: 0, d: 0 }; }
  function isCutaway() { return cutaway; }

  window.addEventListener('resize', function () { setTimeout(resize, 60); });

  return {
    init: init, glOk: glOk, glLost: glLost, glRetry: glRetry, glReset: glReset, glRelease: glRelease, onCanvas: onCanvas, setHost: setHost, resize: resize, build: build, play: play, rotate: rotate,
    setCutaway: setCutaway, isCutaway: isCutaway, celebrate: celebrate, setRobotSkin: setRobotSkin,
    kick: kick, getRobotPos: getRobotPos, fitCamera: fitCamera, stopTitle: stopTitle, setInteractive: setInteractive, resetView: resetView,
    setFocus: setFocus, setRobotTags: setRobotTags, setActiveRobots: setActiveRobots, flashRobot: flashRobot, onTap: onTap, cellInfo: cellInfo, markTap: markTap, clearTap: clearTap
  };
})();
