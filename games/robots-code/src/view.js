/* ROBOTS CODE 3D描画（three.js）
 * ブロックはマスの [x,x+1]×[y,y+1]×[z,z+1]。ロボットは足元が (x+0.5, y, z+0.5)
 */
var VIEW = (function () {
  var T = THREE;
  var renderer, scene, camera, hemi, sun;
  var root, blockGroup, markerGroup, fxGroup;
  var st = null, blocks = {}, W = 1, D = 1;
  var meshesByType = {};
  var robot = null, rpos = { x: 0, y: 0, z: 0, d: 0 };
  var cargoMeshes = {}, switchMeshes = [], goalObj = null, targetMeshes = [];
  var anims = [], particles = [], raf = 0, aliveUntil = 0, titleMode = false;
  var skinName = 'grass', robotSkin = 'default', cutaway = false;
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
    grass: { grass: 0x62c44b, dirt: 0x8b5a2b, stone: 0x8d939c, sky: 0x9ad8ff, fog: 0xd6f1ff, ground: 0x6bb35a, flower: true },
    forest: { grass: 0x3f9e44, dirt: 0x75502c, stone: 0x7c8c86, sky: 0xa9e6cf, fog: 0xd2eee0, ground: 0x3d8a4a, flower: false, moss: true }
  };
  var MATS = {};
  function buildMaterials(name) {
    var S = SKINS[name] || SKINS.grass;
    var seed = name === 'forest' ? 77 : 11;
    var top = tex(seed + 1, function (g, r) {
      noise(g, r, S.grass, 0.28);
      for (var i = 0; i < 10; i++) { g.fillStyle = hex(shade(S.grass, 1.25)); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 1, 1); }
      if (S.moss) for (var j = 0; j < 8; j++) { g.fillStyle = hex(shade(S.grass, 0.75)); g.fillRect(Math.floor(r() * 16), Math.floor(r() * 16), 2, 1); }
      edge(g, shade(S.grass, 0.62));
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
    function lam(t) { return new T.MeshLambertMaterial({ map: t }); }
    var mTop = lam(top), mSide = lam(side), mDirt = lam(dirt), mStone = lam(stone), mPlank = lam(plank);
    MATS = {
      grass: [mSide, mSide, mTop, mDirt, mSide, mSide],
      dirt: mDirt, stone: mStone, placed: mPlank, wood: mPlank,
      crate: lam(crate),
      colors: { grass: S.grass, dirt: S.dirt, stone: S.stone, placed: 0xe0a24a, wood: 0xe0a24a }
    };
    return S;
  }

  /* ---------- 初期化 ---------- */
  function init(canvas) {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'default' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    bindGestures(canvas);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(30, 1, 0.1, 400);
    hemi = new T.HemisphereLight(0xffffff, 0x8a7a66, 1.25); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 12, 4); scene.add(sun);
    scene.add(new T.AmbientLight(0xffffff, 0.25));
    root = new T.Group(); scene.add(root);
    blockGroup = new T.Group(); markerGroup = new T.Group(); fxGroup = new T.Group();
    root.add(blockGroup); root.add(markerGroup); scene.add(fxGroup);
    buildMaterials('grass');
    applySky('grass');
  }
  function applySky(name) {
    var S = SKINS[name] || SKINS.grass;
    scene.background = new T.Color(S.sky);
    scene.fog = new T.Fog(S.fog, 30, 90);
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

  /* ---------- ステージを組み立てる ---------- */
  function clearGroup(g) {
    while (g.children.length) { var c = g.children.pop(); if (c.geometry && c.userData.own) c.geometry.dispose(); }
  }
  var BOX = null;
  function build(stage, world, opt) {
    opt = opt || {};
    st = stage; titleMode = !!opt.title;
    var name = opt.skin || 'grass';
    if (name !== skinName || !MATS.grass) { skinName = name; buildMaterials(name); }
    applySky(name);
    if (!BOX) BOX = new T.BoxGeometry(1, 1, 1);
    W = world.W; D = world.D;
    blocks = {};
    for (var k in world.blocks) blocks[k] = world.blocks[k];
    clearGroup(blockGroup); clearGroup(markerGroup); clearGroup(fxGroup);
    meshesByType = {}; cargoMeshes = {}; switchMeshes = []; targetMeshes = []; goalObj = null; particles = []; anims = [];
    rebuildBlocks();
    buildDecor(world);
    // 目印
    (world.targets || []).forEach(function (t) {
      var ring = new T.Mesh(new T.RingGeometry(0.3, 0.46, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95, side: T.DoubleSide }));
      ring.userData.own = true;
      ring.rotation.x = -Math.PI / 2; ring.position.set(t.x + 0.5, t.y + 0.02, t.z + 0.5);
      markerGroup.add(ring); targetMeshes.push(ring);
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
    if (world.goal) {
      var gg = new T.Group();
      var beam = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 2.6, 18, 1, true), new T.MeshBasicMaterial({ color: 0x7dffb2, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
      beam.position.y = 1.3;
      var ring2 = new T.Mesh(new T.RingGeometry(0.28, 0.45, 24), new T.MeshBasicMaterial({ color: 0x7dffb2, side: T.DoubleSide }));
      ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02;
      var gem = new T.Mesh(new T.OctahedronGeometry(0.2), new T.MeshLambertMaterial({ color: 0xffd34d, emissive: 0x806010 }));
      gem.position.y = 1.15;
      beam.userData.own = ring2.userData.own = gem.userData.own = true;
      gg.add(beam); gg.add(ring2); gg.add(gem);
      gg.position.set(world.goal.x + 0.5, world.goal.y, world.goal.z + 0.5);
      gg.userData.gem = gem;
      markerGroup.add(gg); goalObj = gg;
    }
    (world.cargos || []).forEach(function (c) {
      var m = new T.Mesh(BOX, MATS.crate);
      m.scale.set(0.72, 0.72, 0.72);
      m.position.set(c.x + 0.5, c.y + 0.36, c.z + 0.5);
      markerGroup.add(m); cargoMeshes[c.id] = m;
    });
    // ロボット
    if (robot) root.remove(robot.group);
    robot = makeRobot(stage.robot || 'carrier', robotSkin);
    root.add(robot.group);
    if (opt.extraRobots) opt.extraRobots.forEach(function (e) {
      var rb = makeRobot(e.type, robotSkin);
      rb.group.position.set(e.x + 0.5, e.y, e.z + 0.5); rb.group.rotation.y = -e.d * Math.PI / 2;
      markerGroup.add(rb.group);
    });
    setRobot(world.robot);
    fitCamera(true);
    kick(1500);
  }

  function rebuildBlocks() {
    var byType = {};
    var limitY = cutaway ? rpos.y : 999;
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

  function buildDecor(world) {
    var S = SKINS[skinName];
    // 草花（さわれない飾り）。高い柱の上だけに置く
    var r = rng(W * 31 + D * 7 + (st && st.id ? st.id.charCodeAt(2) : 0));
    var cols = [0xff6b8a, 0xffd34d, 0xffffff, 0xb48cff];
    var hs = world.heights, minH = 99, busy = {};
    hs.forEach(function (row) { row.forEach(function (v) { if (v > 0 && v < minH) minH = v; }); });
    [world.robot, world.goal].concat(world.targets || [], world.switches || [], world.cargos || []).forEach(function (o) { if (o) busy[o.x + ',' + o.z] = 1; });
    // 模範解答で通るマスには飾りを置かない（木はその隣にも置かない）
    if (st && st.model && window.SIM) {
      try {
        SIM.run(st, SIM.fromSpec(st.model)).records.forEach(function (rc) {
          busy[rc.from.x + ',' + rc.from.z] = 1;
          if (rc.to) busy[rc.to.x + ',' + rc.to.z] = 1;
          rc.events.forEach(function (e) { if (e.x != null) busy[e.x + ',' + e.z] = 1; if (e.to) busy[e.to.x + ',' + e.to.z] = 1; });
        });
      } catch (e) {}
    }
    function nearBusy(x, z) { return busy[(x + 1) + ',' + z] || busy[(x - 1) + ',' + z] || busy[x + ',' + (z + 1)] || busy[x + ',' + (z - 1)]; }
    for (var z = 0; z < D; z++) for (var x = 0; x < W; x++) {
      var h = hs[z][x];
      if (h < 1 || h !== minH || blocks[x + ',' + (h - 1) + ',' + z] !== 'grass') continue;
      if (busy[x + ',' + z] || r() > 0.28) continue;
      if (S.flower) {
        var f = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: cols[Math.floor(r() * cols.length)] }));
        f.scale.set(0.12, 0.12, 0.12); f.position.set(x + 0.2 + r() * 0.6, h + 0.12, z + 0.2 + r() * 0.6);
        var stem = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: 0x2f8f3a }));
        stem.scale.set(0.04, 0.12, 0.04); stem.position.set(f.position.x, h + 0.05, f.position.z);
        markerGroup.add(f); markerGroup.add(stem);
      } else if (!nearBusy(x, z)) {
        // 森：小さな木
        var trunk = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: 0x6b4423 }));
        trunk.scale.set(0.14, 0.5, 0.14); trunk.position.set(x + 0.5, h + 0.25, z + 0.5);
        var leaf = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: shade(S.grass, 0.85 + r() * 0.3) }));
        leaf.scale.set(0.6, 0.5, 0.6); leaf.position.set(x + 0.5, h + 0.7, z + 0.5);
        markerGroup.add(trunk); markerGroup.add(leaf);
      }
    }
    // 雲
    var cr = rng(5);
    for (var i = 0; i < 6; i++) {
      var c = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
      c.scale.set(2 + cr() * 3, 0.5, 1.2 + cr() * 1.5);
      var a = cr() * Math.PI * 2, rr = 14 + cr() * 10;
      c.position.set(W / 2 + Math.cos(a) * rr, -3 + cr() * 14, D / 2 + Math.sin(a) * rr);
      markerGroup.add(c);
    }
  }

  /* ---------- ロボット ---------- */
  var RSKIN = {
    default: { carrier: { body: 0x3aa0ff, head: 0xeaf4ff, accent: 0xffb020, eye: 0x65f6ff }, builder: { body: 0xffc93c, head: 0xeceff4, accent: 0x2b3140, eye: 0x65f6ff, hat: 0xff9f1c } },
    sakura: { carrier: { body: 0xff8fc7, head: 0xfff0f7, accent: 0xff4fa3, eye: 0xff6fb5, ribbon: 0xff4fa3 }, builder: { body: 0xff9fd0, head: 0xfff0f7, accent: 0xb5487f, eye: 0xff6fb5, hat: 0xff6fb5, ribbon: 0xffffff } }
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
    if (type === 'builder') {
      arm.add(box(0.08, 0.08, 0.3, C.accent, 0, 0, -0.12));
      arm.add(box(0.2, 0.12, 0.12, 0x596277, 0, 0, -0.3));
    } else {
      body.add(box(0.05, 0.04, 0.3, C.accent, -0.14, 0.3, -0.38));
      body.add(box(0.05, 0.04, 0.3, C.accent, 0.14, 0.3, -0.38));
      body.add(box(0.36, 0.05, 0.05, C.accent, 0, 0.3, -0.25));
    }
    // 向きの矢印と影
    var arrow = new T.Mesh(new T.ConeGeometry(0.16, 0.26, 3), new T.MeshBasicMaterial({ color: 0xffe066 }));
    arrow.userData.own = true;
    arrow.rotation.x = -Math.PI / 2; arrow.scale.z = 0.25; arrow.position.set(0, 0.04, -0.62);
    g.add(arrow);
    var shadow = new T.Mesh(new T.CircleGeometry(0.34, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    shadow.userData.own = true; shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012;
    g.add(shadow);
    var slot = new T.Object3D(); slot.position.set(0, 0.52, -0.5); body.add(slot);
    return { group: g, body: body, head: head, arm: arm, slot: slot, type: type, carry: null };
  }
  function setRobotSkin(name) { robotSkin = name; }

  function setRobot(p) {
    rpos = { x: p.x, y: p.y, z: p.z, d: p.d };
    robot.group.position.set(p.x + 0.5, p.y, p.z + 0.5);
    robot.group.rotation.y = -p.d * Math.PI / 2;
    robot.group.visible = true;
    robot.body.position.set(0, 0, 0); robot.body.rotation.set(0, 0, 0);
    if (cutaway) rebuildBlocks();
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
    if (titleMode) cam.center.y += rad * 0.55;
    if (snap) {
      cam.az = cam.azGoal = AZ0; cam.el = cam.elGoal = EL0; cam.uz = cam.uzGoal = 1;
      cam.pan.set(0, 0, 0); cam.panGoal.set(0, 0, 0);
      cam.target.copy(goalTarget());
    }
    kick(600);
  }
  function goalTarget() {
    var rp = new T.Vector3(robot ? robot.group.position.x : cam.center.x, robot ? robot.group.position.y + 0.5 : cam.center.y, robot ? robot.group.position.z : cam.center.z);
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
          if (now - lastTap < 320) { resetView(); lastTap = 0; } else lastTap = now;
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
    if (goalObj) { goalObj.userData.gem.rotation.y += dt * 1.6; goalObj.userData.gem.position.y = 1.15 + Math.sin(now / 400) * 0.08; }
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
    var p = robot.group.position;
    burst(p.x, p.y + 1, p.z, [0xff5d73, 0xffd34d, 0x65f6ff, 0x7dff9a, 0xb48cff], 46, { speed: 2.6, up: 5, life: 1.6, size: 0.1, g: 0.7, glow: true });
    var y0 = robot.group.position.y, r0 = robot.group.rotation.y;
    return tween(700, function (q) {
      robot.group.position.y = y0 + Math.sin(q * Math.PI) * 0.7;
      robot.group.rotation.y = r0 + q * Math.PI * 2;
    });
  }
  function flashRobot() {
    var mats = [];
    robot.body.traverse(function (o) { if (o.material && o.material.emissive) mats.push(o.material); });
    return tween(600, function (q) {
      var v = Math.sin(q * Math.PI * 4) > 0 ? 0x661111 : 0x000000;
      if (q >= 1) v = 0;
      mats.forEach(function (m) { m.emissive.setHex(v); });
    });
  }
  var qTex = null;
  function question() {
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
    var p = robot.group.position;
    sp.position.set(p.x, p.y + 1.45, p.z);
    fxGroup.add(sp);
    return tween(900, function (q) {
      var s = q < 0.2 ? q / 0.2 * 0.6 : 0.6;
      sp.scale.set(s, s, s);
      sp.position.y = p.y + 1.45 + q * 0.25;
      sp.material.opacity = q > 0.7 ? 1 - (q - 0.7) / 0.3 : 1;
    }).then(function () { fxGroup.remove(sp); });
  }
  function shake() {
    return tween(420, function (q) {
      robot.body.position.x = Math.sin(q * Math.PI * 8) * 0.06 * (1 - q);
    });
  }

  /* ---------- 1ターンの再生 ---------- */
  function wp(p) { return { x: p.x + 0.5, y: p.y, z: p.z + 0.5 }; }
  function play(rec, speed) {
    var dur = 360 / (speed || 1);
    var from = rec.from, to = rec.to || rec.from;
    var g = robot.group, promises = [];
    var k = rec.kind;
    if (k === 'turn') {
      var a0 = -from.d * Math.PI / 2, dd = to.d - from.d;
      if (dd === 3) dd = -1; if (dd === -3) dd = 1;
      var a1 = a0 - dd * Math.PI / 2;
      promises.push(tween(dur * 0.8, function (p) { g.rotation.y = a0 + (a1 - a0) * ease(p); }));
    } else if ((k === 'move' || k === 'jump') && !rec.fail && !rec.warn) {
      var A = wp(from), B = wp({ x: to.x, y: from.y + (rec.up || 0), z: to.z });
      var hop = k === 'jump' ? 0.55 : 0.06;
      promises.push(tween(dur, function (p) {
        var e = ease(p);
        g.position.set(A.x + (B.x - A.x) * e, A.y + (B.y - A.y) * e + Math.sin(p * Math.PI) * hop, A.z + (B.z - A.z) * e);
      }).then(function () {
        if (rec.fall > 0) {
          var y0 = g.position.y, y1 = to.y;
          return tween(Math.max(120, dur * 0.45 * Math.sqrt(rec.fall)), function (p) { g.position.y = y0 + (y1 - y0) * p * p; }).then(function () {
            burst(g.position.x, g.position.y + 0.05, g.position.z, MATS.colors.dirt, 6, { speed: 1, up: 1.2, life: 0.4, size: 0.08 });
          });
        }
      }));
    } else if (k === 'fallVoid') {
      var A2 = wp(from), M = wp(rec.mid);
      promises.push(tween(dur, function (p) { g.position.set(A2.x + (M.x - A2.x) * p, A2.y, A2.z + (M.z - A2.z) * p); })
        .then(function () { var y0 = g.position.y; return tween(700, function (p) { g.position.y = y0 - p * p * 8; }); })
        .then(function () { g.visible = false; }));
    } else if ((k === 'move' || k === 'jump') && (rec.fail || rec.warn)) {
      // ぶつかる
      var dx = SIM.DX[from.d] * 0.28, dz = SIM.DZ[from.d] * 0.28, A3 = wp(from);
      promises.push(tween(dur * 0.9, function (p) {
        var s = Math.sin(p * Math.PI);
        g.position.set(A3.x + dx * s, A3.y + (k === 'jump' ? s * 0.4 : 0), A3.z + dz * s);
      }));
    } else if (k === 'pick') {
      rec.events.forEach(function (ev) {
        if (ev.type !== 'pick') return;
        var m = cargoMeshes[ev.id];
        var start = m.position.clone();
        promises.push(tween(dur, function (p) {
          var t = robot.slot.getWorldPosition(new T.Vector3());
          m.position.lerpVectors(start, t, ease(p));
          m.position.y += Math.sin(p * Math.PI) * 0.3;
          var s = 0.72 - 0.14 * p; m.scale.set(s, s, s);
        }).then(function () {
          markerGroup.remove(m); robot.slot.add(m); m.position.set(0, 0, 0); robot.carry = m;
          m.rotation.y = 0; m.scale.set(0.58, 0.58, 0.58);
        }));
      });
    } else if (k === 'drop') {
      rec.events.forEach(function (ev) {
        if (ev.type !== 'drop' && ev.type !== 'dropVoid') return;
        var m = cargoMeshes[ev.id];
        var wpos = robot.slot.getWorldPosition(new T.Vector3());
        robot.slot.remove(m); markerGroup.add(m); m.position.copy(wpos); m.rotation.y = 0;
        robot.carry = null;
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
      swingArm(dur);
      rec.events.forEach(function (ev) {
        if (ev.type === 'place') {
          var tmp = new T.Mesh(BOX, MATS.placed);
          tmp.position.set(ev.x + 0.5, ev.y + 0.5, ev.z + 0.5); tmp.scale.set(0.01, 0.01, 0.01);
          fxGroup.add(tmp);
          promises.push(tween(dur * 0.8, function (p) { var s = Math.min(1, 1.15 * Math.sin(p * Math.PI * 0.62) / Math.sin(Math.PI * 0.62)); tmp.scale.set(s, s, s); }, dur * 0.2).then(function () {
            fxGroup.remove(tmp);
            blocks[ev.x + ',' + ev.y + ',' + ev.z] = 'placed'; rebuildBlocks();
            burst(ev.x + 0.5, ev.y + 1, ev.z + 0.5, 0xffe9a0, 5, { speed: 1, up: 1.5, life: 0.45, size: 0.07, glow: true });
          }));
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
    } else if (k === 'wait') {
      promises.push(tween(dur, function (p) { robot.head.position.y = 0.8 + Math.sin(p * Math.PI) * 0.04; }));
    }
    // スイッチ
    rec.events.forEach(function (ev) {
      if (ev.type !== 'switch') return;
      var sw = switchMeshes[ev.i];
      promises.push(tween(dur * 0.4, function () {}, dur * 0.6).then(function () {
        sw.userData.btn.material.color.setHex(0x4dff9a); sw.userData.btn.material.emissive.setHex(0x0f5a2e);
        sw.userData.btn.position.y = 0.06;
        burst(sw.position.x, sw.position.y + 0.3, sw.position.z, [0x7dff9a, 0xffffff], 10, { speed: 1.2, up: 2.2, life: 0.6, size: 0.08, glow: true });
      }));
    });
    return Promise.all(promises).then(function () {
      if (rec.to) {
        rpos = { x: rec.to.x, y: rec.to.y, z: rec.to.z, d: rec.to.d };
        if (k !== 'fallVoid') { g.position.set(rpos.x + 0.5, rpos.y, rpos.z + 0.5); g.rotation.y = -rpos.d * Math.PI / 2; }
        if (cutaway) rebuildBlocks();
      }
      if (rec.fail && k !== 'fallVoid') return Promise.all([shake(), flashRobot()]);
      if (rec.warn) { question(); return shake(); }
    });
  }
  function swingArm(dur) {
    var a = robot.arm;
    tween(dur, function (p) { a.rotation.x = -Math.sin(p * Math.PI) * 1.1; });
    var b = robot.body;
    tween(dur, function (p) { b.rotation.x = -Math.sin(p * Math.PI) * 0.12; });
  }

  function stopTitle() { titleMode = false; }
  function getRobotPos() { return rpos; }
  function isCutaway() { return cutaway; }

  window.addEventListener('resize', function () { setTimeout(resize, 60); });

  return {
    init: init, setHost: setHost, resize: resize, build: build, play: play, rotate: rotate,
    setCutaway: setCutaway, isCutaway: isCutaway, celebrate: celebrate, setRobotSkin: setRobotSkin,
    kick: kick, getRobotPos: getRobotPos, fitCamera: fitCamera, stopTitle: stopTitle, setInteractive: setInteractive, resetView: resetView
  };
})();
