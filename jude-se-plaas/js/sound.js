/* Klein klankies met Web Audio – geen klanklêers nodig. */
(function () {
  const JP = window.JP = window.JP || {};
  let ac = null, muted = false;
  let master = null;
  const ctx = () => {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
      if (ac) {
        // alles gaan deur een harder hoofvolume met 'n kompressor, sodat foon- en tabletluidsprekers dit goed speel
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        master = ac.createGain(); master.gain.value = 1.0; master.connect(comp); comp.connect(ac.destination);
      }
    }
    if (ac && ac.state !== 'running') { try { ac.resume(); } catch (e) {} }
    return ac;
  };
  const out = () => master || ac.destination;
  // Blaaiers laat klank eers toe ná 'n aanraking. Ontsluit by elke aanraking (iOS, Android, rekenaar).
  let unlocked = false;
  const unlock = () => {
    const a = ctx(); if (!a) return;
    if (!unlocked) {
      unlocked = true;
      // iPhone/iPad: speel klank selfs as die stil-skakelaar aan is
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      try { const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0); } catch (e) {}
      try {
        if (!navigator.audioSession && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
          const el = document.createElement('audio'); el.setAttribute('playsinline', ''); el.loop = true;
          el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
          el.play().catch(() => {}); JP._silentEl = el;
        }
      } catch (e) {}
    }
  };
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac) { try { ac.resume(); } catch (e) {} } });
  const tone = (type, f0, f1, dur, vol, delay) => {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out()); o.start(t); o.stop(t + dur + 0.05);
  };
  const noise = (dur, freq, vol, delay) => {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + (delay || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(out()); s.start(t);
  };
  // ---- regte opnames (CC0) in sounds/*.mp3, vooraf gelaai; die klein sintese-klankies is net 'n rugsteun ----
  const LENS = {"cow": [1.31, 1.56], "bull": [1.68, 1.93], "calf": [0.99, 1.21], "horse": [1.46, 1.6], "foal": [1.17, 1.29], "donkey": [2.29], "sheep": [0.99, 0.71, 0.85], "lamb": [0.59, 0.56], "goat": [0.79, 0.72], "kid": [0.6], "pig": [1.15, 1.36, 1.1], "piglet": [0.91, 0.95], "hen": [1.92, 1.19, 1.33], "rooster": [1.92, 1.58, 1.86], "chick": [1.6], "duck": [2.0, 1.38], "duckling": [0.59, 0.87], "goose": [2.53], "dog": [0.73, 0.95, 0.6], "puppy": [0.56, 1.22], "jackal": [2.0, 1.97], "cat": [0.9, 1.32, 2.07], "kitten": [0.67, 0.99], "frog": [2.06, 0.85, 1.01], "cricket": [1.18, 1.79], "owl": [2.4, 0.86], "parrot": [1.3, 1.82], "crow": [1.38, 1.27], "bee": [1.6, 1.8], "ui_pick": [0.17], "ui_pop": [0.19], "ui_tap": [0.06], "ui_boing": [0.38], "ui_sparkle": [0.53], "ui_splash": [0.69], "ui_whoosh": [0.97], "ui_tada": [1.32], "ui_hearts": [1.02]};  // id → lengte van elke opname (id.mp3, id-2.mp3, id-3.mp3)
  const bufs = {};
  JP.SOUND_IDS = Object.keys(LENS);
  const loadAll = () => {
    const a = ctx(); if (!a) return;
    JP.SOUND_IDS.forEach((id) => LENS[id].forEach((len, i) => {
      const file = id + (i ? '-' + (i + 1) : '');
      const emb = window.JP_SND && window.JP_SND[file];
      // ingeboude MP3 (voorskou-lêer): lees die base64 direk, want sommige voorskou-panele blokkeer fetch()
      const get = emb ? Promise.resolve().then(() => { const bin = atob(emb.slice(emb.indexOf(',') + 1)), u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); return u.buffer; })
        : fetch('sounds/' + file + '.mp3').then((r) => r.arrayBuffer());
      get.then((ab) => new Promise((res, rej) => { const pr = a.decodeAudioData(ab, res, rej); if (pr && pr.then) pr.then(res, rej); }))
        .then((b) => { (bufs[id] = bufs[id] || [])[i] = b; }).catch(() => {});
    }));
  };
  const lastTake = {};
  // speel 'n opname; as daar meer as een is, 'n ander een as verlede keer. Gee die lengte terug (of false).
  const play = (id, vol, rate, take) => {
    const takes = (bufs[id] || []).map((b, i) => b ? i : -1).filter((i) => i >= 0);
    if (muted) return takes.length ? LENS[id][0] : false;
    const a = ctx(); if (!a || !takes.length) return false;
    let opts = takes.length > 1 ? takes.filter((i) => i !== lastTake[id]) : takes;
    const i = take != null && bufs[id][take] ? take : opts[Math.floor(Math.random() * opts.length)]; lastTake[id] = i;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = bufs[id][i]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 0.9 : vol;
    s.connect(g); g.connect(out()); s.start(); return LENS[id][i] / (rate || 1);
  };
  // net die MP3: geen rekenaarklank as rugsteun nie
  const either = (id, synth, vol) => () => { play(id, vol); };
  JP.sfx = {
    unlock: () => { unlock(); return ctx(); },
    out: () => out(),
    has: (id) => id in LENS,
    len: (id) => (LENS[id] ? Math.max.apply(null, LENS[id]) : 0),
    play: (id, vol, rate, take) => play(id, vol, rate, take),
    lastTake: (id) => lastTake[id],
    pick: either('ui_pick', () => tone('sine', 520, 760, 0.12, 0.18)),
    pop: either('ui_pop', () => { tone('sine', 380, 900, 0.16, 0.3); tone('triangle', 900, 1300, 0.12, 0.12, 0.05); }),
    boing: either('ui_boing', () => { tone('sine', 300, 140, 0.35, 0.25); tone('sine', 150, 260, 0.25, 0.12, 0.12); }),
    sparkle: either('ui_sparkle', () => { [880, 1175, 1480, 1760].forEach((f, i) => tone('triangle', f, f * 1.02, 0.22, 0.12, i * 0.07)); }),
    woof: either('dog', () => { tone('sawtooth', 420, 180, 0.14, 0.16); noise(0.12, 700, 0.25); tone('sawtooth', 380, 170, 0.14, 0.14, 0.2); noise(0.12, 650, 0.2, 0.2); }, 0.75),
    splash: either('ui_splash', () => { noise(0.45, 900, 0.5); tone('sine', 200, 80, 0.3, 0.2); }),
    whoosh: either('ui_whoosh', () => noise(0.4, 1500, 0.25), 0.7),
    tada: either('ui_tada', () => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.3, 0.16, i * 0.11)); }),
    hearts: either('ui_hearts', () => { [660, 880].forEach((f, i) => tone('sine', f, f * 1.25, 0.25, 0.16, i * 0.16)); }),
    tap: either('ui_tap', () => tone('sine', 700, 500, 0.08, 0.12), 0.7),
    ctx: () => (muted ? null : ctx()),
    setMuted: (m) => { muted = m; }, isMuted: () => muted
  };
  loadAll();
})();
