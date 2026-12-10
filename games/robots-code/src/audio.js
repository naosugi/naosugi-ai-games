/* ROBOTS CODE 効果音とBGM（音のファイルは使わず WebAudio で鳴らす。曲はこのゲームのオリジナル） */
var AUDIO = (function () {
  var ctx = null, master, sfxGain, bgmGain, noiseBuf = null;
  var on = { se: true, bgm: true };
  var track = null, trackName = '', timer = 0, step = 0, nextT = 0, unlocked = false;

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function ensure() {
    if (!unlocked) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = on.se ? 0.55 : 0; sfxGain.connect(master);
      bgmGain = ctx.createGain(); bgmGain.gain.value = 0; bgmGain.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') { try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
    return ctx;
  }
  function tone(type, f, t, dur, vol, dest, f2) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, dest, freq, q, type) {
    var s = ctx.createBufferSource(); s.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxGain);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  var SFX = {
    tap: function (t) { tone('square', 880, t, 0.04, 0.08); },
    add: function (t) { tone('square', 660, t, 0.05, 0.1); tone('square', 990, t + 0.05, 0.06, 0.1); },
    del: function (t) { tone('square', 440, t, 0.1, 0.09, null, 200); },
    select: function (t) { tone('triangle', 720, t, 0.05, 0.12); },
    run: function (t) { [523, 659, 784].forEach(function (f, i) { tone('square', f, t + i * 0.05, 0.07, 0.08); }); },
    step: function (t) { tone('triangle', 150, t, 0.07, 0.25, null, 90); noise(t, 0.05, 0.06, null, 500, 1); },
    turn: function (t) { tone('triangle', 320, t, 0.09, 0.12, null, 520); },
    jump: function (t) { tone('square', 280, t, 0.16, 0.09, null, 760); },
    land: function (t) { noise(t, 0.08, 0.12, null, 300, 1); tone('triangle', 110, t, 0.08, 0.2, null, 70); },
    pick: function (t) { tone('triangle', 500, t, 0.1, 0.18, null, 820); },
    drop: function (t) { tone('triangle', 640, t, 0.12, 0.18, null, 300); noise(t + 0.1, 0.06, 0.08, null, 400, 1); },
    place: function (t) { tone('square', 220, t + 0.08, 0.06, 0.12); noise(t + 0.08, 0.06, 0.12, null, 900, 1.2); tone('triangle', 660, t + 0.12, 0.08, 0.1); },
    dig: function (t) { noise(t + 0.08, 0.12, 0.2, null, 700, 0.7); noise(t + 0.2, 0.14, 0.16, null, 450, 0.7); tone('square', 120, t + 0.08, 0.1, 0.06); },
    sw: function (t) { tone('square', 880, t, 0.08, 0.09); tone('square', 1320, t + 0.07, 0.14, 0.09); },
    fail: function (t) { tone('square', 330, t, 0.45, 0.1, null, 100); noise(t, 0.2, 0.08, null, 600, 0.6); },
    fall: function (t) { tone('triangle', 700, t, 0.6, 0.14, null, 80); },
    clear: function (t) {
      [72, 76, 79, 84].forEach(function (m, i) { tone('square', mtof(m), t + i * 0.09, 0.12, 0.1); });
      [72, 76, 79].forEach(function (m) { tone('triangle', mtof(m), t + 0.38, 0.7, 0.12); tone('square', mtof(m + 12), t + 0.38, 0.55, 0.04); });
      tone('triangle', mtof(48), t + 0.38, 0.7, 0.2);
    },
    badge: function (t) { [88, 91, 96].forEach(function (m, i) { tone('triangle', mtof(m), t + i * 0.06, 0.16, 0.12); }); },
    unlock: function (t) { [72, 76, 79, 83, 84, 88, 91, 96].forEach(function (m, i) { tone('square', mtof(m), t + i * 0.06, 0.1, 0.07); tone('triangle', mtof(m), t + i * 0.06, 0.18, 0.08); }); },
    open: function (t) { noise(t, 0.12, 0.05, null, 2400, 0.6, 'highpass'); tone('triangle', 520, t, 0.08, 0.06, null, 780); },
    nope: function (t) { tone('square', 200, t, 0.08, 0.08); tone('square', 160, t + 0.09, 0.1, 0.08); },
    beam: function (t) { tone('sawtooth', 1400, t, 0.2, 0.05, null, 260); noise(t, 0.16, 0.07, null, 3200, 0.8); },
    hit: function (t) { noise(t, 0.1, 0.16, null, 800, 1); tone('square', 190, t, 0.09, 0.1, null, 90); },
    kill: function (t) { [76, 83, 88].forEach(function (m, i) { tone('square', mtof(m), t + i * 0.05, 0.08, 0.07); }); noise(t, 0.28, 0.13, null, 1200, 0.6); },
    bounce: function (t) { tone('square', 900, t, 0.06, 0.08); tone('square', 560, t + 0.06, 0.12, 0.08); },
    magma: function (t) { noise(t, 0.35, 0.12, null, 260, 0.6, 'lowpass'); tone('sine', 70, t, 0.3, 0.12, null, 50); }
  };
  var muted = false; // 「○ターン目まで進める」のあいだは効果音を出さない
  function mute(v) { muted = !!v; }
  function sfx(name) {
    if (muted) return;
    if (!on.se || !ensure() || !SFX[name]) return;
    try { SFX[name](ctx.currentTime + 0.01); } catch (e) {}
  }

  /* ---------- BGM（8分音符ごとの並び。0は休み） ---------- */
  var TRACKS = {
    title: {
      bpm: 116, lead: 'square', leadVol: 0.045, bassVol: 0.11,
      lead1: [72, 76, 79, 76, 84, 79, 76, 79, 74, 79, 83, 79, 86, 83, 79, 83, 72, 76, 81, 76, 84, 81, 76, 81, 77, 81, 84, 81, 77, 76, 74, 71],
      lead2: [84, 0, 83, 84, 86, 0, 84, 83, 81, 0, 79, 0, 83, 0, 0, 0, 81, 0, 79, 81, 84, 0, 81, 79, 77, 0, 76, 74, 76, 0, 0, 0],
      bass: [36, 0, 48, 0, 36, 0, 48, 0, 43, 0, 55, 0, 43, 0, 55, 0, 45, 0, 57, 0, 45, 0, 57, 0, 41, 0, 53, 0, 41, 0, 53, 0]
    },
    grass: {
      bpm: 124, lead: 'square', leadVol: 0.04, bassVol: 0.11,
      lead1: [67, 0, 71, 74, 79, 0, 74, 71, 72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 78, 81, 86, 0, 81, 78, 79, 78, 76, 74, 71, 0, 67, 0],
      lead2: [79, 0, 79, 81, 83, 0, 79, 0, 81, 0, 79, 0, 76, 0, 0, 0, 78, 0, 78, 79, 81, 0, 78, 0, 79, 0, 0, 0, 0, 0, 0, 0],
      bass: [43, 0, 55, 0, 43, 0, 55, 0, 48, 0, 60, 0, 48, 0, 60, 0, 50, 0, 62, 0, 50, 0, 62, 0, 43, 0, 55, 0, 43, 0, 50, 0]
    },
    volcano: {
      bpm: 136, lead: 'square', leadVol: 0.038, bassVol: 0.12,
      lead1: [69, 0, 72, 69, 76, 0, 74, 72, 69, 0, 72, 69, 77, 76, 74, 72, 67, 0, 71, 67, 74, 0, 72, 71, 69, 72, 76, 79, 81, 0, 76, 0],
      lead2: [81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 76, 77, 76, 0, 0, 0, 79, 0, 77, 0, 76, 0, 74, 0, 76, 0, 0, 0, 69, 0, 0, 0],
      bass: [45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 41, 41, 53, 41, 43, 43, 55, 43, 43, 43, 55, 43, 45, 45, 57, 45, 40, 40, 52, 40]
    },
    village: {
      bpm: 112, lead: 'triangle', leadVol: 0.085, bassVol: 0.1,
      lead1: [72, 0, 74, 76, 79, 0, 76, 74, 72, 0, 69, 72, 74, 0, 0, 0, 76, 0, 77, 79, 81, 0, 79, 77, 76, 74, 72, 74, 72, 0, 0, 0],
      lead2: [79, 0, 81, 79, 77, 0, 76, 74, 76, 0, 77, 76, 74, 0, 72, 0, 74, 0, 76, 77, 79, 0, 77, 76, 74, 0, 71, 74, 72, 0, 0, 0],
      bass: [48, 0, 55, 0, 52, 0, 55, 0, 53, 0, 57, 0, 55, 0, 59, 0, 48, 0, 55, 0, 53, 0, 57, 0, 55, 0, 59, 0, 48, 0, 55, 0]
    },
    desert: {
      bpm: 104, lead: 'square', leadVol: 0.034, bassVol: 0.11,
      lead1: [74, 75, 78, 0, 79, 78, 75, 74, 0, 74, 75, 78, 81, 0, 79, 78, 74, 75, 78, 79, 82, 81, 79, 78, 75, 0, 74, 0, 0, 0, 0, 0],
      lead2: [86, 0, 84, 82, 81, 0, 79, 78, 79, 0, 81, 82, 81, 0, 0, 0, 78, 0, 79, 81, 82, 0, 81, 79, 78, 0, 75, 0, 74, 0, 0, 0],
      bass: [50, 0, 0, 50, 57, 0, 50, 0, 51, 0, 0, 51, 58, 0, 51, 0, 50, 0, 0, 50, 57, 0, 50, 0, 48, 0, 0, 48, 50, 0, 0, 0]
    },
    snow: {
      bpm: 92, lead: 'triangle', leadVol: 0.09, bassVol: 0.09,
      lead1: [77, 81, 84, 81, 77, 81, 84, 89, 76, 79, 84, 79, 76, 79, 84, 88, 74, 77, 81, 77, 74, 77, 81, 86, 72, 76, 79, 76, 79, 84, 79, 76],
      lead2: [84, 0, 0, 81, 82, 0, 81, 79, 79, 0, 0, 0, 76, 0, 0, 0, 81, 0, 0, 77, 79, 0, 77, 76, 77, 0, 0, 0, 0, 0, 0, 0],
      bass: [41, 0, 0, 48, 41, 0, 48, 0, 48, 0, 0, 55, 48, 0, 55, 0, 50, 0, 0, 57, 50, 0, 57, 0, 46, 0, 0, 53, 48, 0, 0, 0]
    },
    factory: {
      bpm: 126, lead: 'square', leadVol: 0.035, bassVol: 0.12,
      lead1: [64, 0, 64, 67, 0, 64, 71, 0, 69, 0, 67, 0, 64, 0, 62, 0, 64, 0, 64, 67, 0, 64, 72, 0, 71, 0, 69, 67, 69, 0, 0, 0],
      lead2: [76, 0, 74, 0, 72, 0, 71, 0, 72, 0, 71, 0, 69, 0, 67, 0, 69, 0, 71, 0, 72, 0, 74, 0, 76, 0, 0, 0, 64, 0, 0, 0],
      bass: [40, 40, 52, 40, 40, 40, 52, 40, 38, 38, 50, 38, 36, 36, 48, 36, 40, 40, 52, 40, 40, 40, 52, 40, 45, 45, 57, 45, 43, 43, 55, 43]
    },
    sky: {
      bpm: 118, lead: 'triangle', leadVol: 0.09, bassVol: 0.09,
      lead1: [79, 0, 84, 0, 83, 81, 79, 0, 76, 0, 79, 0, 81, 0, 0, 0, 77, 0, 81, 0, 84, 83, 81, 0, 79, 0, 76, 0, 74, 0, 0, 0],
      lead2: [84, 0, 86, 0, 88, 0, 86, 84, 83, 0, 81, 0, 79, 0, 0, 0, 81, 0, 83, 0, 84, 0, 86, 0, 84, 0, 0, 0, 0, 0, 0, 0],
      bass: [48, 0, 55, 0, 52, 0, 55, 0, 45, 0, 52, 0, 48, 0, 52, 0, 41, 0, 48, 0, 45, 0, 48, 0, 43, 0, 50, 0, 47, 0, 50, 0]
    },
    ocean: {
      bpm: 100, lead: 'triangle', leadVol: 0.09, bassVol: 0.1,
      lead1: [74, 0, 78, 81, 0, 78, 74, 0, 76, 0, 79, 83, 0, 79, 76, 0, 78, 0, 81, 85, 0, 81, 78, 0, 76, 79, 81, 79, 76, 0, 74, 0],
      lead2: [86, 0, 0, 85, 83, 0, 81, 0, 83, 0, 0, 81, 79, 0, 0, 0, 81, 0, 0, 83, 85, 0, 86, 0, 85, 0, 83, 0, 81, 0, 0, 0],
      bass: [50, 0, 0, 57, 0, 0, 50, 0, 52, 0, 0, 59, 0, 0, 52, 0, 54, 0, 0, 61, 0, 0, 54, 0, 52, 0, 0, 57, 45, 0, 0, 0]
    },
    castle: {
      bpm: 108, lead: 'square', leadVol: 0.038, bassVol: 0.11,
      lead1: [67, 0, 67, 70, 74, 0, 72, 70, 69, 0, 65, 0, 69, 0, 0, 0, 70, 0, 70, 74, 77, 0, 75, 74, 72, 0, 69, 0, 67, 0, 0, 0],
      lead2: [79, 0, 77, 75, 74, 0, 72, 0, 74, 0, 75, 0, 77, 0, 0, 0, 79, 0, 81, 0, 82, 0, 79, 0, 74, 0, 0, 0, 67, 0, 0, 0],
      bass: [43, 0, 50, 0, 43, 0, 50, 0, 41, 0, 48, 0, 41, 0, 48, 0, 46, 0, 53, 0, 46, 0, 53, 0, 38, 0, 45, 0, 43, 0, 50, 0]
    },
    forest: {
      bpm: 100, lead: 'triangle', leadVol: 0.09, bassVol: 0.1,
      lead1: [69, 72, 76, 72, 69, 72, 76, 79, 65, 69, 72, 69, 65, 69, 72, 77, 67, 72, 76, 72, 67, 72, 76, 79, 67, 71, 74, 71, 74, 79, 74, 71],
      lead2: [76, 0, 0, 74, 72, 0, 74, 0, 72, 0, 0, 69, 72, 0, 0, 0, 76, 0, 0, 79, 76, 0, 74, 0, 74, 0, 0, 0, 71, 0, 0, 0],
      bass: [45, 0, 0, 52, 45, 0, 52, 0, 41, 0, 0, 48, 41, 0, 48, 0, 48, 0, 0, 55, 48, 0, 55, 0, 43, 0, 0, 50, 43, 0, 50, 0]
    }
  };
  var ALIAS = { library: 'forest', cave: 'volcano', city: 'village', space: 'snow', lab: 'sky', hyper: 'castle', vault: 'factory', maker: 'grass' };
  function schedule() {
    if (!ctx || !track) return;
    var spb = 60 / track.bpm / 2; // 8分音符
    while (nextT < ctx.currentTime + 0.2) {
      var i = step % 32, half = Math.floor(step / 32) % 2;
      var mel = half ? track.lead2 : track.lead1;
      var t = nextT;
      if (mel[i]) tone(track.lead, mtof(mel[i]), t, spb * 0.9, track.leadVol, bgmGain);
      if (track.bass[i]) tone('triangle', mtof(track.bass[i]), t, spb * 1.6, track.bassVol, bgmGain);
      if (i % 2 === 1) noise(t, 0.04, 0.025, bgmGain, 7000, 0.5, 'highpass');
      if (i % 4 === 0) tone('sine', 120, t, 0.12, 0.12, bgmGain, 45);
      if (i % 8 === 4) noise(t, 0.09, 0.04, bgmGain, 1800, 0.7);
      nextT += spb; step++;
    }
  }
  function playBgm(name) {
    if (name === trackName && timer) return;
    trackName = name;
    if (!on.bgm || !ensure()) return;
    track = TRACKS[name] || TRACKS[ALIAS[name]];
    if (!track) return;
    step = 0; nextT = ctx.currentTime + 0.12;
    bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    bgmGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    bgmGain.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.6);
    if (!timer) timer = setInterval(schedule, 40);
  }
  function stopBgm() {
    if (timer) { clearInterval(timer); timer = 0; }
    if (ctx && bgmGain) { bgmGain.gain.cancelScheduledValues(ctx.currentTime); bgmGain.gain.setValueAtTime(0, ctx.currentTime); }
    track = null;
  }
  function setOn(kind, v) {
    on[kind] = !!v;
    if (kind === 'se' && sfxGain) sfxGain.gain.value = v ? 0.55 : 0;
    if (kind === 'bgm') { if (v) { var n = trackName; trackName = ''; playBgm(n || 'title'); } else stopBgm(); }
  }
  function unlock() { unlocked = true; ensure(); if (on.bgm && trackName && !timer) { var n = trackName; trackName = ''; playBgm(n); } }
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) { try { ctx.suspend(); } catch (e) {} }
    else { try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  });
  return { sfx: sfx, mute: mute, playBgm: playBgm, stopBgm: stopBgm, setOn: setOn, unlock: unlock, isOn: function (k) { return on[k]; } };
})();
