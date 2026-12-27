/* Modderpaadjie: help die kleintjie oor die modderpaadjie na sy ma.
   Vlak 1–3: tik die volgende teël (stap vir stap).  Vlak 4–5: sit pyltjies in 'n ry en druk Gaan. */
(function () {
  const JP = window.JP;
  const $ = (id) => document.getElementById(id);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const COLS = 6, ROWS = 4, S = 120, T = 112, X0 = 284, Y0 = 96;
  const tx = (c) => X0 + c * S, ty = (r) => Y0 + r * S;
  const ctr = (c, r) => ({ x: tx(c) + T / 2, y: ty(r) + T / 2 });
  const DIRS = { U: [0, -1, -90], D: [0, 1, 90], L: [-1, 0, 180], R: [1, 0, 0] };
  const key = (c, r) => c + ',' + r;
  const LEVELS = {
    1: { mode: 'tap', len: [4, 4], glow: true, decor: 0 },
    2: { mode: 'tap', len: [6, 7], glow: true, decor: 2 },
    3: { mode: 'tap', len: [8, 9], glow: false, decor: 3 },
    4: { mode: 'arrows', len: [4, 5], show: true, decor: 2, max: 8 },
    5: { mode: 'arrows', len: [5, 7], show: false, decor: 4, max: 10 }
  };
  let ad = null, R = null, idleT = null, timers = [], lastPair = null;
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); JP.hint.stop(); };
  const jude = () => $('mdJude');

  // ---- maak 'n paadjie wat nie aan homself raak nie ----
  function genPath(len) {
    for (let tries = 0; tries < 300; tries++) {
      const start = [0, Math.floor(Math.random() * ROWS)];
      const path = [start]; let budget = 400;
      const ok = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS && !path.some((p, i) => (p[0] === c && p[1] === r) || (i < path.length - 1 && Math.abs(p[0] - c) + Math.abs(p[1] - r) === 1));
      const walk = () => {
        if (path.length === len) return true;
        if (--budget < 0) return false;
        const [c, r] = path[path.length - 1];
        let nb = shuffle([[1, 0], [0, 1], [0, -1], [-1, 0]]);
        if (Math.random() < 0.6) nb = [[1, 0]].concat(nb.filter((d) => d[0] !== 1));
        for (const d of nb) { const n = [c + d[0], r + d[1]]; if (ok(n[0], n[1])) { path.push(n); if (walk()) return true; path.pop(); } }
        return false;
      };
      if (walk()) return path;
    }
    return [[0, 1], [1, 1], [2, 1], [3, 1]];
  }
  // kortste roete (vir die wenk in pyltjie-modus)
  function bfs(from, goal, blocked) {
    const prev = {}, q = [from]; prev[key(from[0], from[1])] = null;
    while (q.length) {
      const p = q.shift(); if (p[0] === goal[0] && p[1] === goal[1]) break;
      for (const k of ['R', 'D', 'U', 'L']) { const d = DIRS[k], n = [p[0] + d[0], p[1] + d[1]], kk = key(n[0], n[1]);
        if (n[0] < 0 || n[0] >= COLS || n[1] < 0 || n[1] >= ROWS || blocked[kk] || kk in prev) continue; prev[kk] = { p, k }; q.push(n); }
    }
    const out = []; let cur = key(goal[0], goal[1]); if (!(cur in prev)) return null;
    while (prev[cur]) { out.unshift(prev[cur].k); const p = prev[cur].p; cur = key(p[0], p[1]); }
    return out;
  }

  const SVG = {
    paw: '<svg class="fp" viewBox="-20 -20 40 40"><ellipse cx="0" cy="4" rx="7" ry="5.5"/><circle cx="-7" cy="-4" r="2.6"/><circle cx="-2.4" cy="-7" r="2.6"/><circle cx="2.4" cy="-7" r="2.6"/><circle cx="7" cy="-4" r="2.6"/></svg>',
    puddle: '<svg viewBox="0 0 112 112"><defs><radialGradient id="pudG" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7a4a24"/><stop offset=".6" stop-color="#5a3416"/><stop offset="1" stop-color="#3a200c"/></radialGradient></defs><ellipse cx="56" cy="62" rx="48" ry="32" fill="#3a2210"/><ellipse cx="56" cy="60" rx="44" ry="28" fill="url(#pudG)"/><ellipse cx="40" cy="50" rx="13" ry="5" fill="rgba(255,240,215,.55)"/><circle cx="68" cy="68" r="4" fill="#8a5a30"/><circle cx="50" cy="72" r="3" fill="#8a5a30"/></svg>',
    bale: '<svg viewBox="0 0 112 112"><ellipse cx="56" cy="98" rx="40" ry="7" fill="rgba(30,50,10,.35)"/><circle cx="56" cy="58" r="40" fill="#c99634"/><circle cx="56" cy="56" r="38" fill="#e8c25f"/><path d="M56 56 m-6 0 a6 6 0 1 1 12 0 a12 12 0 1 1 -24 0 a18 18 0 1 1 36 0 a24 24 0 1 1 -48 0 a30 30 0 1 1 60 0" fill="none" stroke="#b98a2e" stroke-width="2.4"/><path d="M30 26 L82 86" stroke="#8a5a22" stroke-width="3"/></svg>',
    arrow: (rot) => '<svg viewBox="-20 -20 40 40"><path transform="rotate(' + rot + ')" d="M-14 -5 H4 V-13 L16 0 L4 13 V5 H-14 Z" fill="#fff" stroke="#3a6a1c" stroke-width="2.5" stroke-linejoin="round"/></svg>'
  };

  // ---- nuwe rondte ----
  function newRound() {
    clearAll(); $('moment').innerHTML = '';
    const L = LEVELS[ad.level];
    const pool = ad.level <= 2 ? JP.MODDER.small : JP.MODDER.big;
    let pair; do { pair = pick(pool); } while (pool.length > 1 && lastPair && pair[0] === lastPair[0]); lastPair = pair;
    const len = L.len[0] + Math.floor(Math.random() * (L.len[1] - L.len[0] + 1));
    const path = genPath(len), start = path[0], goal = path[path.length - 1];
    const onPath = {}; path.forEach((p, i) => { onPath[key(p[0], p[1])] = i; });
    // hindernisse (nooit op die paadjie nie)
    const free = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!(key(c, r) in onPath)) free.push([c, r]);
    const near = free.filter((p) => path.some((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) === 1));
    const obs = {};
    shuffle(near.concat(shuffle(free))).slice(0, L.decor).forEach((p, i) => { obs[key(p[0], p[1])] = i % 3 === 0 ? 'puddle' : i % 3 === 1 ? 'bale' : 'critter'; });
    R = { L, pair, path, start, goal, onPath, obs, step: 0, pos: start.slice(), mist: 0, missQ: 0, queue: [], running: false, done: false, critter: pick(JP.MODDER.obstacles) };

    const g = $('mdGrid'); g.innerHTML = '';
    g.classList.remove('leave', 'enter');
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const k = key(c, r), t = document.createElement('button');
      t.className = 'tile'; t.dataset.c = c; t.dataset.r = r;
      Object.assign(t.style, { left: tx(c) + 'px', top: ty(r) + 'px' });
      const i = onPath[k];
      const showPath = L.mode === 'tap' || L.show;
      if (i != null && i < path.length - 1 && showPath) {
        t.classList.add('path');
        const n = path[i + 1], rot = n[0] > path[i][0] ? 90 : n[0] < path[i][0] ? -90 : n[1] < path[i][1] ? 0 : 180;
        t.innerHTML = SVG.paw.replace('class="fp"', 'class="fp" style="transform:rotate(' + rot + 'deg) scale(1.15)"');
      }
      if (i === path.length - 1) t.classList.add('goal');
      if (obs[k] === 'puddle') { t.classList.add('puddle'); t.innerHTML = SVG.puddle; }
      if (obs[k] === 'bale') { t.classList.add('bale'); t.innerHTML = SVG.bale; }
      if (obs[k] === 'critter') { t.classList.add('critter'); t.innerHTML = '<img alt="" src="' + JP.A[R.critter].src + '">'; }
      t.setAttribute('aria-label', JP.state.lang === 'af' ? 'Teël' : 'Tile');
      t.addEventListener('click', () => tapTile(c, r, t));
      g.appendChild(t);
    }
    // ma en kleintjie
    const mom = document.createElement('div'); mom.className = 'mdAnimal mom'; mom.id = 'mdMom';
    mom.innerHTML = '<img alt="" src="' + JP.A[pair[1]].src + '">';
    placeAnimal(mom, goal, 186); g.appendChild(mom);
    const baby = document.createElement('div'); baby.className = 'mdAnimal baby'; baby.id = 'mdBaby';
    baby.innerHTML = '<img alt="" src="' + JP.A[pair[0]].src + '">';
    placeAnimal(baby, start, 150); g.appendChild(baby);
    if (goal[0] < start[0]) baby.classList.add('flip'); else mom.classList.add('flip');
    markNext();
    buildPanel();
    armIdle();
    const seenKey = L.mode === 'tap' ? 'modder' : 'modderArrows';
    if (!JP.hintSeen(seenKey)) later(() => { JP.markSeen(seenKey); hint(true); }, 900);
  }
  function placeAnimal(el, p, w) {
    const h = w * 0.8;
    Object.assign(el.style, { width: w + 'px', height: h + 'px', left: (tx(p[0]) + T / 2 - w / 2) + 'px', top: (ty(p[1]) + T - 8 - h * 0.9) + 'px' });
  }
  const tileEl = (c, r) => $('mdGrid').querySelector('.tile[data-c="' + c + '"][data-r="' + r + '"]');
  function markNext() {
    $('mdGrid').querySelectorAll('.tile.next').forEach((t) => t.classList.remove('next'));
    if (R.L.mode !== 'tap' || R.done) return;
    if (!R.L.glow && R.missQ < 2) return;
    const n = R.path[R.step + 1]; if (n) tileEl(n[0], n[1]).classList.add('next');
  }

  // ---- tik-modus ----
  function tapTile(c, r, t) {
    JP.sfx.unlock(); clearTimeout(idleT); JP.hint.stop();
    if (R.done || R.running) return;
    const k = key(c, r);
    if (R.L.mode !== 'tap') {   // in pyltjie-modus wys 'n teël-tik net waar die kleintjie is
      $('mdBaby').classList.remove('nudge'); void $('mdBaby').offsetWidth; $('mdBaby').classList.add('nudge'); armIdle(); return;
    }
    const n = R.path[R.step + 1];
    if (n && n[0] === c && n[1] === r) {
      R.step++; R.pos = n.slice(); R.missQ = 0;
      moveBaby(n); JP.sfx.pop();
      t.classList.add('trod');
      if (R.step === R.path.length - 1) { later(arrive, 450); return; }
      markNext(); armIdle(); return;
    }
    if (R.onPath[k] != null && R.onPath[k] > R.step) { // verder op die paadjie: net 'n saggie wenk, geen fout nie
      const nx = tileEl(n[0], n[1]); nx.classList.remove('flash'); void nx.offsetWidth; nx.classList.add('flash'); setTimeout(() => nx.classList.remove('flash'), 1900);
      armIdle(); return;
    }
    if (R.onPath[k] != null) { armIdle(); return; } // agter die kleintjie
    R.mist++; R.missQ++;
    if (R.obs[k] === 'puddle') { splashAt(c, r); JP.sfx.splash(); }
    else JP.sfx.boing();
    t.classList.remove('wig'); void t.offsetWidth; t.classList.add('wig');
    JP.judePose(jude(), 'tiltq', 1000);
    markNext(); armIdle();
  }
  function moveBaby(p, quick) {
    const b = $('mdBaby'), old = R.drawn || R.start;
    if (p[0] < old[0]) b.classList.add('flip'); else if (p[0] > old[0]) b.classList.remove('flip');
    R.drawn = p.slice();
    b.style.transition = quick ? 'left .6s ease-in-out, top .6s ease-in-out' : '';
    placeAnimal(b, p, 150);
    b.classList.remove('walk'); void b.offsetWidth; b.classList.add('walk');
    clearTimeout(b._wt); b._wt = setTimeout(() => b.classList.remove('walk'), 460);
  }
  function splashAt(c, r) {
    const m = $('moment'), p = ctr(c, r);
    for (let i = 0; i < 10; i++) { const d = document.createElement('div'); d.className = 'm-drop'; d.style.left = (p.x - 8 + Math.random() * 16) + 'px'; d.style.top = (p.y) + 'px'; d.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px'); d.style.setProperty('--dy', (-40 - Math.random() * 80) + 'px'); d.style.animationDelay = '0s'; m.appendChild(d); setTimeout(() => d.remove(), 1200); }
  }

  // ---- pyltjie-modus ----
  function buildPanel() {
    const P = $('mdPanel');
    P.hidden = R.L.mode !== 'arrows';
    if (P.hidden) return;
    const arrows = ['U', 'L', 'R', 'D'];
    const labels = { af: { U: 'Op', L: 'Links', R: 'Regs', D: 'Af', undo: 'Een terug', go: 'Gaan!' }, en: { U: 'Up', L: 'Left', R: 'Right', D: 'Down', undo: 'Undo', go: 'Go!' } }[JP.state.lang];
    P.innerHTML = '<div class="arrows">' + arrows.map((k) => '<button class="arr" data-k="' + k + '" aria-label="' + labels[k] + '">' + SVG.arrow(DIRS[k][2]) + '</button>').join('') + '</div>'
      + '<div class="queue" id="mdQueue"></div>'
      + '<button class="undo" id="mdUndo" aria-label="' + labels.undo + '"><svg viewBox="0 0 32 32" fill="none" stroke="#5a3a1c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8 L5 15 L12 22"/><path d="M5 15 H19 a7 7 0 0 1 0 14 H15"/></svg></button>'
      + '<button class="go" id="mdGo" aria-label="' + labels.go + '"><svg viewBox="0 0 26 26"><path d="M6 3 L23 13 L6 23 Z" fill="#fff"/></svg></button>';
    P.querySelectorAll('.arr').forEach((b) => b.addEventListener('click', () => addArrow(b.dataset.k)));
    $('mdUndo').addEventListener('click', undo);
    $('mdGo').addEventListener('click', go);
    paintQueue();
  }
  function paintQueue() {
    const q = $('mdQueue'); if (!q) return;
    let h = '';
    for (let i = 0; i < R.L.max; i++) { const k = R.queue[i]; h += '<span class="q' + (k ? ' on' : '') + (i === R.runAt ? ' now' : '') + '">' + (k ? SVG.arrow(DIRS[k][2]) : '') + '</span>'; }
    q.innerHTML = h;
    $('mdGo').classList.toggle('ready', R.queue.length > 0 && !R.running);
  }
  function addArrow(k) {
    JP.sfx.unlock(); clearTimeout(idleT); JP.hint.stop();
    if (R.running || R.done) return;
    if (R.queue.length >= R.L.max) { JP.sfx.boing(); return; }
    if (R.atStartPending) resetBaby();
    R.queue.push(k); JP.sfx.pick(); paintQueue(); armIdle();
  }
  function undo() {
    JP.sfx.unlock(); clearTimeout(idleT); JP.hint.stop();
    if (R.running || R.done || !R.queue.length) return;
    if (R.atStartPending) resetBaby();
    R.queue.pop(); JP.sfx.tap(); paintQueue(); armIdle();
  }
  function resetBaby() { R.atStartPending = false; R.pos = R.start.slice(); moveBaby(R.start, true); $('mdBaby').classList.remove('muddy'); }
  const blockedAt = (c, r) => c < 0 || c >= COLS || r < 0 || r >= ROWS || R.obs[key(c, r)] === 'bale' || R.obs[key(c, r)] === 'critter';
  function go() {
    JP.sfx.unlock(); clearTimeout(idleT); JP.hint.stop();
    if (R.running || R.done) return;
    if (!R.queue.length) { const gb = $('mdGo'); gb.classList.remove('wig'); void gb.offsetWidth; gb.classList.add('wig'); return; }
    if (R.atStartPending || R.pos[0] !== R.start[0] || R.pos[1] !== R.start[1]) { resetBaby(); later(go, 700); return; }
    R.running = true; JP.sfx.pop();
    let p = R.start.slice(), i = 0;
    const stepFn = () => {
      if (i >= R.queue.length) { R.runAt = -1; paintQueue(); fail('short'); return; }
      R.runAt = i; paintQueue();
      const d = DIRS[R.queue[i]], n = [p[0] + d[0], p[1] + d[1]];
      if (blockedAt(n[0], n[1])) {
        const b = $('mdBaby'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
        JP.sfx.boing(); const te = tileEl(n[0], n[1]); if (te) { te.classList.remove('wig'); void te.offsetWidth; te.classList.add('wig'); }
        fail('bump'); return;
      }
      p = n; R.pos = n.slice(); moveBaby(n);
      const te = tileEl(n[0], n[1]); te.classList.add('trod');
      if (R.obs[key(n[0], n[1])] === 'puddle') { later(() => { splashAt(n[0], n[1]); JP.sfx.splash(); $('mdBaby').classList.add('muddy'); fail('mud'); }, 420); return; }
      if (n[0] === R.goal[0] && n[1] === R.goal[1]) { R.runAt = -1; paintQueue(); later(arrive, 450); return; }
      JP.sfx.tap();
      i++; later(stepFn, 520);
    };
    later(stepFn, 250);
  }
  function fail() {
    R.running = false; R.mist++; R.missQ++; R.atStartPending = true;
    JP.judePose(jude(), 'tiltq', 1200);
    later(() => { if (!R.done && R.atStartPending) resetBaby(); paintQueue(); }, 1400);
    armIdle(R.missQ >= 2 ? 3000 : 9000);
  }

  // ---- by ma! ----
  function arrive() {
    R.done = true; R.running = false; clearTimeout(idleT); JP.hint.stop(); markNext();
    ad.record(R.mist);
    const b = $('mdBaby'), m = $('mdMom');
    b.classList.add('hug'); m.classList.add('hug');
    JP.sfx.tada();
    const len = JP.voice(R.pair[1]);
    later(() => { JP.voice(R.pair[0]); JP.sfx.hearts(); hearts(); JP.judePose(jude(), 'jump', 2000); }, Math.max(700, len * 1000));
    later(JP.moment, 2600);
    later(() => { $('mdGrid').classList.add('leave'); $('mdPanel').classList.add('leave'); JP.sfx.whoosh(); }, 5400);
    later(() => { $('mdPanel').classList.remove('leave'); newRound(); $('mdGrid').classList.add('enter'); }, 5950);
  }
  function hearts() {
    const p = ctr(R.goal[0], R.goal[1]), mo = $('moment');
    for (let i = 0; i < 5; i++) { const h = document.createElement('div'); h.className = 'm-heart'; h.style.left = (p.x - 20 + (i - 2) * 34) + 'px'; h.style.top = (p.y - 70) + 'px'; h.style.animationDelay = (i * 0.12) + 's';
      h.innerHTML = '<svg viewBox="0 0 40 36"><path d="M20 34 C 4 22 0 14 4 8 C 8 2 16 3 20 10 C 24 3 32 2 36 8 C 40 14 36 22 20 34 Z" fill="#ef5a7a" stroke="#c43a5a" stroke-width="2"/></svg>'; mo.appendChild(h); setTimeout(() => h.remove(), 2600); }
  }

  // ---- wenke ----
  function armIdle(ms) { clearTimeout(idleT); idleT = setTimeout(() => hint(false), ms || 9000); }
  function hint(first) {
    if (!R || R.done || R.running) return;
    JP.hint.stop();
    JP.judePose(jude(), 'bark', 900); JP.sfx.woof();
    if (R.L.mode === 'tap') {
      const n = R.path[R.step + 1]; if (!n) return;
      const te = tileEl(n[0], n[1]);
      JP.hint.flash([$('mdBaby'), te]);
      let at = JP.hint.tap(ctr(n[0], n[1]), 1300);
      if (first) { const n2 = R.path[R.step + 2]; if (n2) JP.hint.tap(ctr(n2[0], n2[1]), at); }
    } else {
      // wat moet volgende gebeur?
      const blocked = {}; Object.keys(R.obs).forEach((k) => { blocked[k] = true; });
      let p = R.start.slice(), bad = false, reached = false;
      for (const k of R.queue) { const d = DIRS[k], n = [p[0] + d[0], p[1] + d[1]]; if (blockedAt(n[0], n[1]) || blocked[key(n[0], n[1])]) { bad = true; break; } p = n; if (p[0] === R.goal[0] && p[1] === R.goal[1]) { reached = true; break; } }
      const btn = (sel) => { const e = document.querySelector('#mdPanel ' + sel); const r = e.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return { el: e, p: { x: (r.left - s.left + r.width / 2) / JP.scale, y: (r.top - s.top + r.height / 2) / JP.scale } }; };
      let target;
      if (bad) target = btn('#mdUndo');
      else if (reached) target = btn('#mdGo');
      else { const route = bfs(p, R.goal, blocked); target = route && route.length && R.queue.length < R.L.max ? btn('.arr[data-k="' + route[0] + '"]') : btn('#mdUndo'); }
      JP.hint.flash(first ? [$('mdBaby'), $('mdMom'), target.el] : [target.el]);
      JP.hint.tap(target.p, first ? 1600 : 900);
    }
    armIdle(14000);
  }

  JP.modder = {
    start: () => { ad = JP.adapt('modder'); if (!jude().firstChild) jude().innerHTML = JP.judeSVG(''); newRound(); },
    stop: () => { clearAll(); $('moment').innerHTML = ''; },
    _R: () => R
  };
})();
