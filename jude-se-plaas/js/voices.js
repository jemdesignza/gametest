/* Jude se Plaas – dierestemme, gemaak met Web Audio (geen klanklêers nodig).
   As daar later regte opnames is: sit hulle in sounds/<id>.mp3 en voeg die id by JP.RECORDED. */
(function () {
  const JP = window.JP = window.JP || {};
  JP.RECORDED = [];
  JP.SYNTH_FALLBACK = false;   // die ou rekenaar-gemaakte stemme is afgeskakel   // bv. ['cow', 'dog'] wanneer sounds/cow.mp3 en sounds/dog.mp3 bestaan

  let noiseBuf = null;
  const getNoise = (a) => {
    if (noiseBuf) return noiseBuf;
    const n = a.sampleRate * 2; noiseBuf = a.createBuffer(1, n, a.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  };
  const ramp = (param, pts, t, d) => {
    param.setValueAtTime(pts[0], t);
    for (let i = 1; i < pts.length; i++) param.linearRampToValueAtTime(pts[i], t + d * i / (pts.length - 1));
  };
  // een "lettergreep": ossillator (+ asem) deur filters, met omhulsel, vibrato en tremolo
  function syl(a, out, t0, s) {
    const t = t0 + (s.t || 0), d = s.d, vol = s.vol == null ? 0.4 : s.vol, att = s.att || 0.02;
    const env = a.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + att);
    env.gain.setValueAtTime(vol, t + Math.max(att, d - (s.rel || 0.08)));
    env.gain.linearRampToValueAtTime(0.0001, t + d);
    let head = env;
    // tremolo (am)
    if (s.am) {
      const amg = a.createGain(); amg.gain.value = 1 - s.am[1] / 2;
      const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = s.am[0]; lg.gain.value = s.am[1] / 2;
      l.connect(lg); lg.connect(amg.gain); l.start(t); l.stop(t + d + 0.1);
      amg.connect(env); head = amg;
    }
    // filters
    let first = head;
    (s.flt || []).slice().reverse().forEach((f) => {
      const b = a.createBiquadFilter(); b.type = f.type; b.Q.value = f.Q || 1;
      ramp(b.frequency, f.f, t, d); b.connect(first); first = b;
    });
    env.connect(out);
    if (s.f) {
      const o = a.createOscillator(); o.type = s.type || 'sawtooth'; ramp(o.frequency, s.f, t, d);
      if (s.vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = s.vib[0]; lg.gain.value = s.vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.1); }
      o.connect(first); o.start(t); o.stop(t + d + 0.05);
    }
    if (s.noise) {
      const n = a.createBufferSource(), ng = a.createGain(); n.buffer = getNoise(a); ng.gain.value = s.noise;
      n.connect(ng); ng.connect(first); n.start(t, Math.random()); n.stop(t + d + 0.05);
    }
  }
  const BP = (f, Q) => ({ type: 'bandpass', f: [].concat(f), Q: Q || 2 });
  const LP = (f, Q) => ({ type: 'lowpass', f: [].concat(f), Q: Q || 1 });
  const rep = (n, gap, s) => Array.from({ length: n }, (_, i) => Object.assign({}, s, { t: (s.t || 0) + i * gap }));

  const V = {
    cow:   [{ d: 1.35, f: [96, 120, 114, 98], vib: [5, 2], flt: [LP([300, 750, 650, 340], 7)], vol: 0.75, att: 0.15, rel: 0.3, noise: 0.04 }],
    bull:  [{ d: 1.5, f: [70, 88, 84, 68], vib: [4, 2], flt: [LP([250, 600, 520, 260], 7)], vol: 0.9, att: 0.15, rel: 0.35, noise: 0.06 }],
    calf:  [{ d: 0.8, f: [175, 215, 185], vib: [6, 3], flt: [LP([500, 1150, 700], 6)], vol: 0.6, att: 0.08, rel: 0.2 }],
    sheep: [{ d: 1.0, f: [320, 334, 300], vib: [7, 5], am: [7, 0.8], flt: [BP([850, 1100, 800], 2.5)], vol: 0.8, att: 0.06, rel: 0.25 }],
    lamb:  [{ d: 0.8, f: [480, 500, 440], vib: [8, 7], am: [8, 0.8], flt: [BP([1100, 1400, 1000], 2.5)], vol: 0.7, att: 0.05, rel: 0.2 }],
    goat:  [{ d: 0.9, f: [380, 400, 350], vib: [10, 8], am: [11, 0.95], flt: [BP([1400, 1500, 1200], 5)], vol: 0.9, att: 0.05, rel: 0.2 }],
    kid:   [{ d: 0.7, f: [560, 600, 520], vib: [11, 10], am: [12, 0.95], flt: [BP([1700, 1900, 1500], 5)], vol: 0.8, att: 0.05, rel: 0.2 }],
    dog:   rep(2, 0.3, { d: 0.17, f: [480, 330, 210], flt: [BP([950, 600], 1.5)], vol: 0.7, noise: 0.25, rel: 0.06 }),
    puppy: rep(3, 0.2, { d: 0.11, f: [900, 1300, 850], flt: [BP(1500, 1.5)], vol: 0.5, noise: 0.1, rel: 0.04 }),
    jackal: [].concat(rep(2, 0.18, { d: 0.1, f: [900, 1200], flt: [BP(1400, 2)], vol: 0.4, noise: 0.08 }),
      [{ t: 0.42, d: 1.0, f: [620, 1100, 1050, 700], vib: [6, 18], flt: [BP([1100, 1500, 1400, 900], 2)], vol: 0.55, att: 0.1, rel: 0.3 }]),
    cat:   [{ d: 0.8, f: [520, 760, 700, 470], vib: [5, 8], flt: [BP([700, 1700, 1500, 800], 3.5)], vol: 0.8, att: 0.06, rel: 0.25 }],
    kitten: [{ d: 0.55, f: [800, 1100, 950, 700], vib: [6, 10], flt: [BP([1200, 2200, 1800, 1100], 3.5)], vol: 0.6, att: 0.05, rel: 0.2 }],
    duck:  rep(3, 0.26, { d: 0.18, f: [310, 250], flt: [BP(1150, 6), LP(2400)], vol: 0.9, noise: 0.05, rel: 0.05 }),
    duckling: rep(4, 0.17, { d: 0.09, f: [1400, 1800, 1300], type: 'triangle', flt: [BP(1800, 3)], vol: 0.45 }),
    goose: rep(2, 0.38, { d: 0.3, f: [430, 470, 380], type: 'square', flt: [BP(900, 4)], vol: 0.6, rel: 0.08 }),
    pig:   rep(3, 0.28, { d: 0.22, f: [150, 195, 130], am: [42, 0.8], flt: [LP([450, 950, 400], 5)], vol: 0.9, noise: 0.14, rel: 0.06 }),
    piglet: rep(3, 0.2, { d: 0.14, f: [380, 520, 300], am: [50, 0.6], flt: [BP([900, 1500, 800], 2)], vol: 0.6, noise: 0.05 }),
    hen:   [].concat(rep(3, 0.2, { d: 0.09, f: [480, 380], flt: [BP(1000, 3)], vol: 0.6 }),
      [{ t: 0.62, d: 0.45, f: [580, 760, 520], flt: [BP([1100, 1400, 1000], 3)], vol: 0.7, rel: 0.15 }]),
    rooster: [{ d: 0.18, f: [560, 600], flt: [BP(1500, 2.5)], vol: 0.7 }, { t: 0.23, d: 0.18, f: [700, 770], flt: [BP(1600, 2.5)], vol: 0.7 },
      { t: 0.46, d: 0.2, f: [680, 720], flt: [BP(1500, 2.5)], vol: 0.7 }, { t: 0.72, d: 0.75, f: [900, 990, 820], vib: [6, 12], flt: [BP([1700, 1900, 1500], 2.5)], vol: 0.8, rel: 0.3 }],
    chick: rep(4, 0.2, { d: 0.1, type: 'sine', f: [3200, 4300, 3600], vol: 0.35, att: 0.01, rel: 0.03 }),
    horse: [{ d: 1.3, f: [720, 1300, 1150, 820, 520], vib: [13, 45], flt: [BP([1200, 1900, 1500, 950, 700], 2)], vol: 0.6, att: 0.06, rel: 0.3 },
      { t: 1.38, d: 0.32, flt: [BP(520, 1.2)], noise: 0.6, vol: 0.6 }],
    foal:  [{ d: 0.9, f: [1000, 1600, 1300, 800], vib: [14, 50], flt: [BP([1500, 2200, 1700, 1100], 2)], vol: 0.5, att: 0.05, rel: 0.25 }],
    donkey: [{ d: 0.34, f: [900, 1020], flt: [BP(1800, 2)], vol: 0.55, noise: 0.25 }, { t: 0.4, d: 0.42, f: [270, 220], flt: [BP(700, 2), LP(1600)], vol: 0.85, noise: 0.1 },
      { t: 0.9, d: 0.34, f: [900, 1020], flt: [BP(1800, 2)], vol: 0.55, noise: 0.25 }, { t: 1.3, d: 0.5, f: [270, 210], flt: [BP(700, 2), LP(1600)], vol: 0.85, noise: 0.1, rel: 0.2 }],
    frog:  rep(2, 0.46, { d: 0.3, type: 'square', f: [180, 205, 160], am: [28, 0.95], flt: [LP(900, 2)], vol: 0.6 }),
    cricket: rep(3, 0.42, { d: 0.26, type: 'sine', f: [4400, 4450], am: [46, 1], vol: 0.25 }),
    owl:   [{ d: 0.45, type: 'triangle', f: [420, 385], flt: [LP(900)], vol: 0.75, att: 0.08, rel: 0.2 }, { t: 0.65, d: 0.25, type: 'triangle', f: [420, 400], flt: [LP(900)], vol: 0.65, att: 0.05 },
      { t: 1.0, d: 0.55, type: 'triangle', f: [420, 370], flt: [LP(900)], vol: 0.75, att: 0.08, rel: 0.25 }],
    pigeon: [{ d: 0.55, type: 'triangle', f: [320, 430, 300], vib: [18, 14], flt: [LP(800)], vol: 0.7, att: 0.08 }, { t: 0.7, d: 0.75, type: 'triangle', f: [300, 390, 270], vib: [18, 14], flt: [LP(800)], vol: 0.7, att: 0.08, rel: 0.25 }],
    bee:   [{ d: 1.4, f: [210, 232, 200, 222], vib: [9, 12], am: [6, 0.5], flt: [LP(950, 2)], vol: 0.45, att: 0.15, rel: 0.3 }]
  };
  JP.VOICE_IDS = Object.keys(V);
  JP.hasVoice = (id) => !!V[id] || !!JP.sfx.len(id);
  JP.voiceLen = (id) => { if (JP.sfx.len(id)) return JP.sfx.len(id); const spec = V[id]; return spec ? Math.max.apply(null, spec.map((s) => (s.t || 0) + s.d)) : 0; };
  // speel die dier se klank; gee die lengte (sekondes) terug
  JP.voice = (id, take) => {
    // eers die regte opname (sounds/<id>.mp3); net as daar nie een is nie, die gesintetiseerde stem
    if (JP.sfx.len(id)) { const l = JP.sfx.play(id, 1, 1, take); if (l !== false) return l; }
    // net die MP3-opnames speel; as een nog nie gelaai het nie, bly dit eerder stil as om 'n rekenaarklank te speel
    if (JP.sfx.len(id) || !JP.SYNTH_FALLBACK) return JP.sfx.len(id) || 0;
    const spec = V[id]; if (!spec) return 0;
    const len = Math.max.apply(null, spec.map((s) => (s.t || 0) + s.d));
    const a = JP.sfx.ctx(); if (!a) return len;
    const NORM = { cow: 0.6, bull: 0.6, pig: 0.55, frog: 0.8, calf: 0.8 };
    const out = a.createGain(); out.gain.value = NORM[id] || 1.0; out.connect(JP.sfx.out());
    const t0 = a.currentTime + 0.03;
    spec.forEach((s) => syl(a, out, t0, s));
    setTimeout(() => { try { out.disconnect(); } catch (e) {} }, (len + 0.6) * 1000);
    return len;
  };
})();
