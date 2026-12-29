/* Modderpaadjie: 'n doolhof op die plaas. Die kind sit sy vinger op die kleintjie en trek 'n paadjie
   deur die heining-doolhof tot by sy ma in die kraal. (Tik op die volgende blok werk ook.)
   Vlak 1: 3×2, spore wys die pad · 2: 4×3, spore · 3: 5×3 · 4: 6×4 · 5: 7×5 */
(function () {
  const JP = window.JP;
  const $ = (id) => document.getElementById(id);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LEVELS = { 1: [3, 2, true], 2: [4, 3, true], 3: [5, 3, false], 4: [6, 4, false], 5: [7, 5, false] };
  const BOX = { x: 196, y: 76, w: 840, h: 556 };
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let ad = null, R = null, idleT = null, timers = [], lastPair = null, drag = null, bumpT = 0;
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); JP.hint.stop(); drag = null; };
  const jude = () => $('mdJude');
  const key = (c, r) => c + ',' + r;

  // ---- doolhof maak (spanning tree, "recursive backtracker") ----
  function makeMaze(cols, rows) {
    const open = {}; // open["c,r|c2,r2"]
    const seen = {}; const stack = [[Math.floor(Math.random() * cols), Math.floor(Math.random() * rows)]]; seen[key(...stack[0])] = 1;
    while (stack.length) {
      const [c, r] = stack[stack.length - 1];
      const nb = shuffle(DIRS).map((d) => [c + d[0], r + d[1]]).filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && !seen[key(x, y)]);
      if (!nb.length) { stack.pop(); continue; }
      const n = nb[0]; seen[key(...n)] = 1; open[key(c, r) + '|' + key(...n)] = open[key(...n) + '|' + key(c, r)] = 1; stack.push(n);
    }
    return open;
  }
  const isOpen = (a, b) => !!R.open[key(...a) + '|' + key(...b)];
  function bfs(from, to) {
    const prev = {}; prev[key(...from)] = null; const q = [from];
    while (q.length) { const p = q.shift(); if (p[0] === to[0] && p[1] === to[1]) break;
      DIRS.forEach((d) => { const n = [p[0] + d[0], p[1] + d[1]]; if (!(key(...n) in prev) && isOpen(p, n)) { prev[key(...n)] = p; q.push(n); } }); }
    const out = []; let cur = to; while (cur) { out.unshift(cur); cur = prev[key(...cur)]; } return out;
  }
  function farthest(from) {
    const dist = {}; dist[key(...from)] = 0; const q = [from]; let far = from;
    while (q.length) { const p = q.shift(); DIRS.forEach((d) => { const n = [p[0] + d[0], p[1] + d[1]]; if (!(key(...n) in dist) && isOpen(p, n)) { dist[key(...n)] = dist[key(...p)] + 1; if (dist[key(...n)] > dist[key(...far)]) far = n; q.push(n); } }); }
    return far;
  }
  const cx = (c) => R.ox + (c + 0.5) * R.s, cy = (r) => R.oy + (r + 0.5) * R.s;
  const cellAt = (p) => { const c = Math.floor((p.x - R.ox) / R.s), r = Math.floor((p.y - R.oy) / R.s); return c >= 0 && r >= 0 && c < R.cols && r < R.rows ? [c, r] : null; };

  // ---- teken die doolhof: heining met 'n grondpaadjie uitgekap ----
  function paintMaze() {
    const el = $('mzCanvas'), K = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    el.width = 1280 * K; el.height = 720 * K;
    const ctx = el.getContext('2d'); ctx.setTransform(K, 0, 0, K, 0, 0);
    let seed = 1234 + R.cols * 77 + R.rows; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const Rn = (a, b) => a + (b - a) * rnd();
    const { s, ox, oy, cols, rows } = R, t = R.wall, W2 = cols * s, H2 = rows * s;
    const round = (x, y, w, h, rr) => { ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); };
    // skaduwee onder die heining
    ctx.fillStyle = 'rgba(30,50,10,0.35)'; round(ox - t / 2 + 4, oy - t / 2 + 10, W2 + t, H2 + t, t); ctx.fill();
    // heining-blok
    ctx.save(); round(ox - t / 2, oy - t / 2, W2 + t, H2 + t, t); ctx.clip();
    ctx.fillStyle = '#2f5a1c'; ctx.fillRect(0, 0, 1280, 720);
    const greens = ['#3d7424', '#4a8a2c', '#356a20', '#5a9a34', '#2c5418', '#69a83c'];
    for (let i = 0; i < (W2 + t) * (H2 + t) / 55; i++) { const x = Rn(ox - t, ox + W2 + t), y = Rn(oy - t, oy + H2 + t), r = Rn(3, 8);
      ctx.fillStyle = greens[Math.floor(rnd() * greens.length)]; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, Rn(0, 3), 0, 6.3); ctx.fill(); }
    for (let i = 0; i < (W2 + t) * (H2 + t) / 900; i++) { const x = Rn(ox - t, ox + W2 + t), y = Rn(oy - t, oy + H2 + t);
      ctx.fillStyle = 'rgba(220,255,170,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, 3, 2, Rn(0, 3), 0, 6.3); ctx.fill(); }
    ctx.restore();
    // paadjies uitkap
    const ph = s - t; // paadjie-breedte
    const carve = (fill, grow, dy) => {
      ctx.fillStyle = fill;
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const x = cx(c), y = cy(r) + (dy || 0); round(x - ph / 2 - grow, y - ph / 2 - grow, ph + grow * 2, ph + grow * 2, ph * 0.3); ctx.fill();
        if (c + 1 < cols && isOpen([c, r], [c + 1, r])) { ctx.fillRect(x, y - ph / 2 - grow, s, ph + grow * 2); }
        if (r + 1 < rows && isOpen([c, r], [c, r + 1])) { ctx.fillRect(x - ph / 2 - grow, y, ph + grow * 2, s); }
      }
    };
    carve('#24440f', 4, 0);           // donker rand teen die heining
    carve('#7d5a35', 0, 0);           // grond
    ctx.save(); ctx.globalCompositeOperation = 'source-atop';
    carve('#9b7448', -4, -4);         // ligter middel = bietjie diepte
    ctx.restore();
    // klippies en grondspikkels
    for (let i = 0; i < cols * rows * 26; i++) {
      const c = Math.floor(rnd() * cols), r = Math.floor(rnd() * rows), x = cx(c) + Rn(-ph / 2.4, ph / 2.4), y = cy(r) + Rn(-ph / 2.4, ph / 2.4);
      ctx.fillStyle = ['rgba(60,35,15,0.35)', 'rgba(190,150,100,0.45)', 'rgba(120,85,50,0.5)'][i % 3];
      ctx.beginPath(); ctx.ellipse(x, y, Rn(1, 3), Rn(1, 2.2), 0, 0, 6.3); ctx.fill();
    }
    // heining-blare oor die rande, sodat dit nie te glad lyk nie
    for (let c = 0; c <= cols; c++) for (let r = 0; r <= rows; r++) {
      for (let i = 0; i < 3; i++) { const x = ox + c * s + Rn(-t / 3, t / 3), y = oy + r * s + Rn(-t / 3, t / 3);
        ctx.fillStyle = greens[Math.floor(rnd() * greens.length)]; ctx.beginPath(); ctx.ellipse(x, y, Rn(4, 8), Rn(3, 6), Rn(0, 3), 0, 6.3); ctx.fill(); }
    }
    // spore op die regte pad (vlak 1–2)
    if (R.showPrints) {
      R.sol.forEach((p, i) => { if (i === 0 || i === R.sol.length - 1) return;
        const n = R.sol[i + 1], a = Math.atan2(n[1] - p[1], n[0] - p[0]);
        ctx.save(); ctx.translate(cx(p[0]), cy(p[1])); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = 'rgba(62,36,16,0.45)';
        const k = Math.min(1.4, s / 110);
        [[-9, 10], [9, -10]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(dx * k, dy * k + 4 * k, 6 * k, 5 * k, 0, 0, 6.3); ctx.fill();
          [[-5, -4], [-1.7, -6.5], [1.7, -6.5], [5, -4]].forEach(([tx, ty]) => { ctx.beginPath(); ctx.arc(dx * k + tx * k, dy * k + ty * k, 1.9 * k, 0, 6.3); ctx.fill(); }); });
        ctx.restore(); });
    }
    // die kraal by die ma: houtpale en relings, oop aan die kant waar die paadjie inkom
    const g = R.goal, inn = R.sol[R.sol.length - 2], gx = cx(g[0]), gy = cy(g[1]), h = ph / 2 - 2;
    ctx.fillStyle = 'rgba(230,200,120,0.55)'; round(gx - h, gy - h, h * 2, h * 2, ph * 0.25); ctx.fill();
    const sides = { L: [[-h, -h], [-h, h]], R: [[h, -h], [h, h]], U: [[-h, -h], [h, -h]], D: [[-h, h], [h, h]] };
    const entry = inn[0] < g[0] ? 'L' : inn[0] > g[0] ? 'R' : inn[1] < g[1] ? 'U' : 'D';
    Object.keys(sides).forEach((k) => {
      if (k === entry) return;
      const [[x1, y1], [x2, y2]] = sides[k];
      [0.35, 0.7].forEach((f) => { ctx.strokeStyle = '#6b4220'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx + x1, gy + y1 - 10 * f); ctx.lineTo(gx + x2, gy + y2 - 10 * f); ctx.stroke();
        ctx.strokeStyle = '#a8763e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx + x1, gy + y1 - 10 * f - 1.5); ctx.lineTo(gx + x2, gy + y2 - 10 * f - 1.5); ctx.stroke(); });
      for (let i = 0; i <= 2; i++) { const px = gx + x1 + (x2 - x1) * i / 2, py = gy + y1 + (y2 - y1) * i / 2; ctx.fillStyle = '#5a3519'; ctx.fillRect(px - 4, py - 14, 8, 18); ctx.fillStyle = '#8a5a2c'; ctx.fillRect(px - 4, py - 14, 8, 3); }
    });
  }

  // ---- nuwe rondte ----
  function newRound() {
    clearAll(); $('moment').innerHTML = '';
    const [cols, rows, prints] = LEVELS[ad.level];
    const s = Math.min(200, BOX.w / cols, BOX.h / rows);
    const pool = ad.level <= 2 ? JP.MODDER.small : JP.MODDER.big;
    let pair; do { pair = pick(pool); } while (pool.length > 1 && lastPair && pair[0] === lastPair[0]); lastPair = pair;
    R = { cols, rows, s, wall: Math.max(18, Math.min(38, s * 0.27)), ox: BOX.x + (BOX.w - cols * s) / 2, oy: BOX.y + (BOX.h - rows * s) / 2, showPrints: prints, pair, mist: 0, missQ: 0, done: false, wrongSeen: {} };
    // kies 'n doolhof waar die pad lank genoeg is
    let best = null;
    for (let i = 0; i < 12; i++) {
      R.open = makeMaze(cols, rows);
      const start = [0, Math.floor(Math.random() * rows)], goal = farthest(start), sol = bfs(start, goal);
      if (!best || sol.length > best.sol.length) best = { open: R.open, start, goal, sol };
      if (sol.length >= Math.ceil(cols * rows * 0.55)) break;
    }
    Object.assign(R, best); R.trail = [R.start.slice()];
    R.onSol = {}; R.sol.forEach((p) => { R.onSol[key(...p)] = 1; });
    paintMaze();
    const wrap = $('mzWrap'); wrap.classList.remove('leave', 'enter');
    const an = $('mzAnimals'); an.innerHTML = '';
    const mom = document.createElement('div'); mom.className = 'mdAnimal mom'; mom.id = 'mdMom'; mom.innerHTML = '<img alt="" src="' + JP.pic(pair[1]) + '">';
    const baby = document.createElement('div'); baby.className = 'mdAnimal baby'; baby.id = 'mdBaby'; baby.innerHTML = '<img alt="" src="' + JP.pic(pair[0]) + '">';
    an.appendChild(mom); an.appendChild(baby);
    placeAnimal(mom, R.goal, s * 1.05, true); placeAnimal(baby, R.start, s * 0.92, true);
    if (R.goal[0] > R.start[0]) mom.classList.add('flip');
    drawTrail();
    armIdle();
    if (!JP.hintSeen('doolhof')) later(() => { JP.markSeen('doolhof'); hint(true); }, 900);
  }
  function placeAnimal(el, p, w, instant) {
    const h = w * 0.8;
    if (instant) el.style.transition = 'none';
    Object.assign(el.style, { width: w + 'px', height: h + 'px', left: (cx(p[0]) - w / 2) + 'px', top: (cy(p[1]) + R.s * 0.32 - h * 0.9) + 'px' });
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
  }
  function drawTrail() {
    const pts = R.trail.map((p) => cx(p[0]) + ',' + cy(p[1])).join(' ');
    const w = (R.s - R.wall) * 0.42;
    $('mzTrail').innerHTML = R.trail.length > 1
      ? '<polyline points="' + pts + '" fill="none" stroke="rgba(70,40,16,0.55)" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<polyline points="' + pts + '" fill="none" stroke="rgba(150,105,60,0.55)" stroke-width="' + (w * 0.35) + '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 ' + (w * 0.9) + '"/>'
      : '';
  }

  // ---- trek met die vinger ----
  const here = () => R.trail[R.trail.length - 1];
  function stepTo(n) {
    const cur = here(), prev = R.trail[R.trail.length - 2];
    if (prev && n[0] === prev[0] && n[1] === prev[1]) { R.trail.pop(); moveBaby(n); drawTrail(); return true; }  // terug
    if (Math.abs(n[0] - cur[0]) + Math.abs(n[1] - cur[1]) !== 1) return false;
    if (!isOpen(cur, n)) { bump(n); return false; }
    R.trail.push(n.slice()); moveBaby(n); drawTrail();
    JP.sfx.tap();
    if (!R.onSol[key(...n)] && !R.wrongSeen[key(...n)]) { R.wrongSeen[key(...n)] = 1; R.mist++; R.missQ++; }
    if (n[0] === R.goal[0] && n[1] === R.goal[1]) { drag = null; later(arrive, 250); }
    return true;
  }
  function moveBaby(p) {
    const b = $('mdBaby'), old = R.drawnAt || R.start;
    if (p[0] < old[0]) b.classList.add('flip'); else if (p[0] > old[0]) b.classList.remove('flip');
    R.drawnAt = p.slice();
    placeAnimal(b, p, R.s * 0.92);
    b.classList.remove('walk'); void b.offsetWidth; b.classList.add('walk');
  }
  function bump(n) {
    const now = Date.now(); if (now - bumpT < 700) return; bumpT = now;
    JP.sfx.boing();
    const b = $('mdBaby'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  function onDown(e) {
    if (!R || R.done) return;
    JP.sfx.unlock(); clearTimeout(idleT); JP.hint.stop();
    const p = JP.toStage(e), c = cellAt(p), cur = here();
    if (!c) return;
    if (c[0] === cur[0] && c[1] === cur[1]) { drag = { last: p }; try { e.target.setPointerCapture(e.pointerId); } catch (x) {} return; }
    // tik op 'n buurblok werk ook
    if (Math.abs(c[0] - cur[0]) + Math.abs(c[1] - cur[1]) === 1) { if (stepTo(c)) { drag = { last: p }; try { e.target.setPointerCapture(e.pointerId); } catch (x) {} } armIdle(); return; }
    // elders getik: wys waar om te begin
    const b = $('mdBaby'); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
    JP.hint.flash([b]); armIdle(4000);
  }
  function onMove(e) {
    if (!drag || !R || R.done) return;
    const p = JP.toStage(e), a = drag.last, d = Math.hypot(p.x - a.x, p.y - a.y), n = Math.max(1, Math.ceil(d / (R.s / 5)));
    for (let i = 1; i <= n; i++) {
      const q = { x: a.x + (p.x - a.x) * i / n, y: a.y + (p.y - a.y) * i / n }, c = cellAt(q), cur = here();
      if (!c || (c[0] === cur[0] && c[1] === cur[1])) continue;
      if (!stepTo(c)) { drag.last = { x: cx(cur[0]), y: cy(cur[1]) }; return; }
      if (!drag) return;
    }
    drag.last = p;
  }
  function onUp() { if (drag) { drag = null; armIdle(R.missQ >= 2 ? 3000 : 9000); } }

  // ---- by ma! ----
  function arrive() {
    R.done = true; clearTimeout(idleT); JP.hint.stop();
    const up = ad.record(R.mist).up;
    const b = $('mdBaby'), m = $('mdMom');
    b.classList.add('hug'); m.classList.add('hug');
    JP.sfx.tada();
    const len = JP.voice(R.pair[1]);
    later(() => { JP.voice(R.pair[0]); JP.sfx.hearts(); hearts(); JP.judePose(jude(), 'jump', 2000); }, Math.max(700, len * 1000));
    // 'n snaakse oomblik net as die kind 'n vlak opskuif
    const next = up ? 5400 : 3200;
    if (up) later(JP.moment, 2600);
    later(() => { $('mzWrap').classList.add('leave'); }, next);
    later(() => { newRound(); $('mzWrap').classList.add('enter'); }, next + 550);
  }
  function hearts() {
    const mo = $('moment'), x = cx(R.goal[0]), y = cy(R.goal[1]);
    for (let i = 0; i < 5; i++) { const h = document.createElement('div'); h.className = 'm-heart'; h.style.left = (x - 20 + (i - 2) * 34) + 'px'; h.style.top = (y - 80) + 'px'; h.style.animationDelay = (i * 0.12) + 's';
      h.innerHTML = '<svg viewBox="0 0 40 36"><path d="M20 34 C 4 22 0 14 4 8 C 8 2 16 3 20 10 C 24 3 32 2 36 8 C 40 14 36 22 20 34 Z" fill="#ef5a7a" stroke="#c43a5a" stroke-width="2"/></svg>'; mo.appendChild(h); setTimeout(() => h.remove(), 2600); }
  }

  // ---- wenke: die vinger trek die volgende stukkie pad ----
  function armIdle(ms) { clearTimeout(idleT); idleT = setTimeout(() => hint(false), ms || 9000); }
  function hint(first) {
    if (!R || R.done || drag) return;
    JP.hint.stop();
    JP.judePose(jude(), 'bark', 900); JP.sfx.woof();
    const route = bfs(here(), R.goal).slice(0, first ? 5 : 4);
    JP.hint.flash(first ? [$('mdBaby'), $('mdMom')] : [$('mdBaby')]);
    JP.hint.trace(route.map((p) => ({ x: cx(p[0]), y: cy(p[1]) })), 1500);
    armIdle(15000);
  }

  const T = $('mzTouch');
  T.addEventListener('pointerdown', onDown);
  T.addEventListener('pointermove', onMove);
  T.addEventListener('pointerup', onUp);
  T.addEventListener('pointercancel', onUp);

  JP.modder = {
    start: () => { ad = JP.adapt('modder'); if (!jude().firstChild) jude().innerHTML = JP.judeSVG(''); newRound(); },
    stop: () => { clearAll(); $('moment').innerHTML = ''; },
    _R: () => R
  };
})();
