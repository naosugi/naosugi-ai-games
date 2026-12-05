// 曲：ブラウザ内で合成するチップチューン（すべてこのゲームのための書き下ろし）
// 各パートは「音の高さ(MIDI番号):長さ(16分音符の数)」を並べたもの。r は休み。どのパートも64ステップ（4小節）でそろえる。
export const TRACKS = {
  theme: { bpm: 88, voices: [
    { type: 'triangle', vol: .09, seq: '41:16 38:16 34:16 36:16' },
    { type: 'triangle', vol: .05, seq: '65:2 69:2 72:2 77:2 76:4 72:4 | 62:2 65:2 69:2 74:2 72:8 | 58:2 62:2 65:2 70:2 69:4 65:4 | 60:2 64:2 67:2 72:2 70:4 67:4' },
  ], drums: {} },
  dig: { bpm: 100, voices: [
    { type: 'square', vol: .04, seq: '48:2 r:2 55:2 r:2 52:2 r:2 55:2 r:2 | 41:2 r:2 48:2 r:2 45:2 r:2 48:2 r:2 | 43:2 r:2 50:2 r:2 47:2 r:2 50:2 r:2 | 48:2 r:2 55:2 r:2 52:2 r:2 48:2 r:2' },
    { type: 'triangle', vol: .06, seq: '72:2 76:2 79:2 76:2 74:4 72:4 | 69:2 72:2 74:4 r:8 | 76:2 79:2 81:2 79:2 76:4 74:4 | 72:4 74:2 72:2 67:8' },
  ], drums: { k: [8, 0] } },
  court: { bpm: 118, voices: [
    { type: 'square', vol: .045, seq: '45:2 57:2 45:2 57:2 45:2 57:2 45:2 57:2 | 43:2 55:2 43:2 55:2 43:2 55:2 43:2 55:2 | 41:2 53:2 41:2 53:2 41:2 53:2 41:2 53:2 | 40:2 52:2 40:2 52:2 40:2 52:2 40:2 52:2' },
    { type: 'square', vol: .028, seq: '69:4 r:2 72:2 71:4 69:4 | 67:6 69:2 71:8 | 65:4 67:2 69:2 72:4 71:4 | 68:8 r:8' },
  ], drums: { k: [8, 0], s: [8, 4], h: [2, 0] } },
  pursuit: { bpm: 140, voices: [
    { type: 'square', vol: .05, seq: '38:1 38:1 50:2 38:1 38:1 50:2 38:1 38:1 50:2 38:1 38:1 50:2 | 34:1 34:1 46:2 34:1 34:1 46:2 34:1 34:1 46:2 34:1 34:1 46:2 | 36:1 36:1 48:2 36:1 36:1 48:2 36:1 36:1 48:2 36:1 36:1 48:2 | 33:1 33:1 45:2 33:1 33:1 45:2 33:1 33:1 45:2 33:1 33:1 45:2' },
    { type: 'square', vol: .035, seq: '74:2 72:2 74:2 77:2 76:4 74:2 72:2 | 70:2 72:2 74:4 70:4 69:4 | 72:2 74:2 76:2 77:2 79:4 77:2 76:2 | 73:4 76:4 81:8' },
    { type: 'triangle', vol: .04, seq: '62:16 58:16 60:16 57:16' },
  ], drums: { k: [4, 0], s: [8, 4], h: [2, 0] } },
  calm: { bpm: 72, voices: [
    { type: 'triangle', vol: .05, seq: '60:2 64:2 67:2 72:2 67:2 64:2 60:2 64:2 | 57:2 60:2 64:2 69:2 64:2 60:2 57:2 60:2 | 53:2 57:2 60:2 65:2 60:2 57:2 53:2 57:2 | 55:2 59:2 62:2 67:2 62:2 59:2 55:2 59:2' },
    { type: 'sine', vol: .045, seq: '76:8 74:8 72:16 69:8 72:8 71:16' },
  ], drums: {} },
  // 最終話：母星AIの本性が出たあと。追い詰めの曲を、さらに速く激しくした曲
  final: { bpm: 168, voices: [
    { type: 'square', vol: .05, seq: '38:1 50:1 38:1 50:1 38:1 50:1 38:1 50:1 38:1 50:1 38:1 50:1 38:1 50:1 41:1 43:1 | 34:1 46:1 34:1 46:1 34:1 46:1 34:1 46:1 34:1 46:1 34:1 46:1 34:1 46:1 46:1 45:1 | 36:1 48:1 36:1 48:1 36:1 48:1 36:1 48:1 36:1 48:1 36:1 48:1 36:1 48:1 48:1 50:1 | 33:1 45:1 33:1 45:1 33:1 45:1 33:1 45:1 33:1 45:1 33:1 45:1 33:1 45:1 45:1 49:1' },
    { type: 'square', vol: .036, seq: '74:1 r:1 74:1 77:1 81:2 79:2 77:2 76:2 74:4 | 70:2 74:2 77:2 82:4 81:2 79:4 | 72:2 76:2 79:2 84:4 83:2 81:4 | 81:2 80:2 81:2 85:2 88:8' },
    { type: 'sawtooth', vol: .014, seq: '62:8 65:8 | 58:8 62:8 | 60:8 64:8 | 61:8 64:8' },
  ], drums: { k: [2, 0], s: [8, 4] } },
  mother: { bpm: 110, voices: [
    { type: 'square', vol: .045, seq: '35:4 35:4 35:2 36:2 35:4 | 35:4 35:4 35:2 36:2 35:4 | 34:4 34:4 34:2 35:2 34:4 | 35:4 35:4 36:4 35:4' },
    { type: 'sine', vol: .05, seq: '83:4 r:4 82:4 r:4 | 79:2 78:2 r:12 | 83:4 r:4 86:4 r:4 | 84:2 83:2 r:4 77:8' },
    { type: 'sawtooth', vol: .012, seq: '47:32 46:32' },
  ], drums: { k: [8, 0], s: [16, 12] } },
};

function compile(def) {
  let steps = 0;
  const voices = def.voices.map(v => {
    const ev = []; let p = 0;
    for (const tok of v.seq.split(/\s+/)) {
      if (!tok || tok === '|') continue;
      const [n, l] = tok.split(':'); const len = +l;
      if (n !== 'r') ev[p] = [+n, len];
      p += len;
    }
    steps = Math.max(steps, p);
    return { type: v.type, vol: v.vol, ev };
  });
  const hit = d => d ? (s => s % d[0] === d[1]) : () => false;
  return { bpm: def.bpm, steps, voices, k: hit(def.drums.k), s: hit(def.drums.s), h: hit(def.drums.h) };
}

// 曲の再生係。ctx() は AudioContext、out() は出力先、vol() は 0〜1 の音量を返す関数
export function makeBgm(ctx, out, noiseBuf, vol) {
  const st = { name: null, want: null, timer: null, step: 0, next: 0, g: null, tr: null };
  const cache = {};
  function note(c, type, f, t, dur, v) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006);
    g.gain.exponentialRampToValueAtTime(v * .55, t + Math.min(.08, dur * .5)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(st.g); o.start(t); o.stop(t + dur + .02);
  }
  function drum(c, kind, t) {
    if (kind === 'k') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .14); o.connect(g); g.connect(st.g); o.start(t); o.stop(t + .16); return; }
    const nb = noiseBuf(); if (!nb) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; f.type = kind === 's' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 's' ? 1800 : 7000;
    const d = kind === 's' ? .1 : .03; g.gain.setValueAtTime(kind === 's' ? .07 : .03, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(st.g); s.start(t); s.stop(t + d + .02);
  }
  function tick() {
    const c = ctx(); if (!c || !st.tr) return;
    const spb = 60 / st.tr.bpm / 4;
    while (st.next < c.currentTime + .15) {
      const s = st.step, t = st.next;
      for (const v of st.tr.voices) { const e = v.ev[s]; if (e) note(c, v.type, 440 * Math.pow(2, (e[0] - 69) / 12), t, e[1] * spb * .92, v.vol); }
      if (st.tr.k(s)) drum(c, 'k', t); if (st.tr.s(s)) drum(c, 's', t); if (st.tr.h(s)) drum(c, 'h', t);
      st.next += spb; st.step = (s + 1) % st.tr.steps;
    }
  }
  function stop() {
    clearInterval(st.timer); st.timer = null;
    const c = ctx();
    if (st.g && c) { const g = st.g; g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .5); setTimeout(() => g.disconnect(), 700); }
    st.g = null; st.name = null;
  }
  return {
    play(name) {
      st.want = name;
      const c = ctx(); if (!c || c.state !== 'running') return;
      if (st.name === name && st.timer) return;
      stop(); if (!name || !TRACKS[name]) return;
      st.tr = cache[name] || (cache[name] = compile(TRACKS[name]));
      st.g = c.createGain(); st.g.connect(out());
      const v = Math.max(.0001, vol());
      st.g.gain.setValueAtTime(.0001, c.currentTime); st.g.gain.exponentialRampToValueAtTime(v, c.currentTime + .5);
      st.step = 0; st.next = c.currentTime + .08; st.name = name;
      st.timer = setInterval(tick, 25); tick();
    },
    resume() { if (st.want && !st.timer) this.play(st.want); },
    setVol() { const c = ctx(); if (st.g && c) st.g.gain.setTargetAtTime(Math.max(.0001, vol()), c.currentTime, .1); if (!vol()) stop(); else this.resume(); },
    get name() { return st.name; },
  };
}
