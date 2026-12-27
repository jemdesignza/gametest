/* Klein klankies met Web Audio – geen klanklêers nodig. */
(function () {
  const JP = window.JP = window.JP || {};
  let ac = null, muted = false;
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  const tone = (type, f0, f1, dur, vol, delay) => {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  };
  const noise = (dur, freq, vol, delay) => {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + (delay || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  };
  JP.sfx = {
    unlock: () => ctx(),
    pick: () => tone('sine', 520, 760, 0.12, 0.18),
    pop: () => { tone('sine', 380, 900, 0.16, 0.3); tone('triangle', 900, 1300, 0.12, 0.12, 0.05); },
    boing: () => { tone('sine', 300, 140, 0.35, 0.25); tone('sine', 150, 260, 0.25, 0.12, 0.12); },
    sparkle: () => { [880, 1175, 1480, 1760].forEach((f, i) => tone('triangle', f, f * 1.02, 0.22, 0.12, i * 0.07)); },
    woof: () => { tone('sawtooth', 420, 180, 0.14, 0.16); noise(0.12, 700, 0.25); tone('sawtooth', 380, 170, 0.14, 0.14, 0.2); noise(0.12, 650, 0.2, 0.2); },
    splash: () => { noise(0.45, 900, 0.5); tone('sine', 200, 80, 0.3, 0.2); },
    whoosh: () => noise(0.4, 1500, 0.25),
    tada: () => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.3, 0.16, i * 0.11)); },
    hearts: () => { [660, 880].forEach((f, i) => tone('sine', f, f * 1.25, 0.25, 0.16, i * 0.16)); },
    tap: () => tone('sine', 700, 500, 0.08, 0.12),
    ctx: () => (muted ? null : ctx()),
    setMuted: (m) => { muted = m; }, isMuted: () => muted
  };
})();
