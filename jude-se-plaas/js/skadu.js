/* Skadu-Kraal: sleep (of tik) elke dier na sy skaduwee op die bord. */
(function () {
  const JP = window.JP;
  const $ = (id) => document.getElementById(id);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // uitleg (in verhoog-pixels, 1280×720)
  const LAYOUT = {
    2: { slotX: [490, 790], slot: [270, 216], slotTop: 180, trayX: [520, 760], tray: [230, 184], trayTop: 466 },
    3: { slotX: [400, 640, 880], slot: [250, 200], slotTop: 190, trayX: [420, 640, 860], tray: [220, 176], trayTop: 470 },
    4: { slotX: [340, 540, 740, 940], slot: [212, 170], slotTop: 214, trayX: [350, 560, 770, 980], tray: [190, 152], trayTop: 484 }
  };

  let round = null, sel = null, idleT = null, endT = [], lastSet = null, ad = null;
  const lvl = () => ad.level;
  const jude = () => $('skJude');

  // ---- kies diere vir 'n rondte ----
  function chooseAnimals() {
    const S = JP.SKADU;
    /* vlak 1: 2 skaduwees wat baie verskil · 2–3: 3 wat baie verskil (3: gloei eers ná 2 foute)
       4: 3 wat amper eenders lyk · 5: 4 skaduwees (3 eenders + 1), een gespieël, een skuins */
    if (lvl() <= 3) {
      const cats = shuffle(Object.keys(S.small)).slice(0, lvl() === 1 ? 2 : 3);
      const prev = round ? round.list.map((x) => x.id) : [];
      return cats.map((c) => { const fresh = S.small[c].filter((id) => prev.indexOf(id) < 0); return { id: pick(fresh.length ? fresh : S.small[c]), mirror: false, tilt: 0 }; });
    }
    const keys = Object.keys(S.sets).filter((k) => k !== lastSet && S.sets[k].length >= 3);
    const k = pick(keys); lastSet = k;
    const three = shuffle(S.sets[k]).slice(0, 3);
    if (lvl() === 4) return three.map((id) => ({ id, mirror: false, tilt: 0 }));
    const otherKey = pick(Object.keys(S.sets).filter((x) => x !== k));
    const four = shuffle(three.concat([pick(S.sets[otherKey].filter((id) => three.indexOf(id) < 0))]));
    const mi = Math.floor(Math.random() * 4); let ti = Math.floor(Math.random() * 4); if (ti === mi) ti = (ti + 1) % 4;
    return four.map((id, i) => ({ id, mirror: i === mi, tilt: i === ti ? (Math.random() < 0.5 ? -9 : 9) : 0 }));
  }

  function newRound() {
    clearTimeout(idleT); hidePaw(); clearEnd();
    $('moment').innerHTML = '';
    ['slots', 'tray'].forEach((k) => $(k).classList.remove('leave', 'enter'));
    const list = chooseAnimals(), n = list.length, L = LAYOUT[n];
    list.forEach((it) => { it.src = JP.pic(it.id); });
    const srcOf = {}; list.forEach((it) => { srcOf[it.id] = it.src; });
    round = { n, list, filled: 0, missesThis: 0, slots: [], pals: [], srcOf };
    sel = null;
    const slots = $('slots'), tray = $('tray'); slots.innerHTML = ''; tray.innerHTML = '';
    list.forEach((it, i) => {
      const a = JP.A[it.id];
      const d = document.createElement('button');
      d.className = 'slot';
      const w = L.slot[0], h = L.slot[1], x = L.slotX[i] - w / 2, y = L.slotTop;
      Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      d.innerHTML = '<span class="glow"></span><img alt="" src="' + it.src + '">';
      d.querySelector('img').style.transform = (it.mirror ? 'scaleX(-1) ' : '') + 'rotate(' + it.tilt + 'deg)';
      d.setAttribute('aria-label', (JP.state.lang === 'af' ? 'Skaduwee' : 'Shadow') + ' ' + (i + 1));
      d.addEventListener('click', () => { if (sel) tryDrop(sel, round.slots[i]); });
      slots.appendChild(d);
      round.slots.push({ el: d, id: it.id, cx: L.slotX[i], cy: y + h / 2, x, y, w, h, done: false, it });
    });
    const order = shuffle(list.map((it) => it.id));
    order.forEach((id, i) => {
      const a = JP.A[id], w = L.tray[0], h = L.tray[1], x = L.trayX[i] - w / 2, y = L.trayTop;
      const p = document.createElement('div');
      p.className = 'pal'; p.setAttribute('role', 'button'); p.tabIndex = 0;
      p.setAttribute('aria-label', a[JP.state.lang]);
      Object.assign(p.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      p.innerHTML = '<img alt="" src="' + srcOf[id] + '">';
      const pal = { el: p, id, home: { x, y }, w, h, done: false };
      round.pals.push(pal);
      bindDrag(pal);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(pal); } });
      tray.appendChild(p);
    });
    armIdle();
    if (!JP.hintSeen('skadu')) later(() => { if (round && !round.filled) demo(); }, 900);
  }

  // ---- sleep en tik ----
  function bindDrag(pal) {
    const el = pal.el;
    let start = null, moved = false, off = null;
    el.addEventListener('pointerdown', (e) => {
      if (pal.done) return;
      e.preventDefault(); JP.sfx.unlock();
      el.setPointerCapture(e.pointerId);
      const p = JP.toStage(e);
      start = p; moved = false; off = { x: p.x - parseFloat(el.style.left), y: p.y - parseFloat(el.style.top) };
      clearTimeout(idleT); hidePaw();
    });
    el.addEventListener('pointermove', (e) => {
      if (!start) return;
      const p = JP.toStage(e);
      if (!moved && Math.hypot(p.x - start.x, p.y - start.y) > 10) { moved = true; el.classList.add('drag'); el.classList.remove('sel'); if (sel === pal) sel = null; JP.sfx.pick(); }
      if (!moved) return;
      el.style.left = (p.x - off.x) + 'px'; el.style.top = (p.y - off.y) + 'px';
      const c = center(pal), s = nearest(c, 200);
      round.slots.forEach((sl) => sl.el.classList.toggle('near', !!s && sl === s && sl.id === pal.id && showGlow()));
    });
    const end = (e) => {
      if (!start) return;
      start = null; el.classList.remove('drag');
      round.slots.forEach((sl) => sl.el.classList.remove('near'));
      if (!moved) { select(pal); return; }
      const s = nearest(center(pal), 140);
      if (s) tryDrop(pal, s); else goHome(pal);
      armIdle();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }
  const showGlow = () => lvl() <= 2 || round.missesThis >= 2;
  const center = (pal) => ({ x: parseFloat(pal.el.style.left) + pal.w / 2, y: parseFloat(pal.el.style.top) + pal.h / 2 });
  function nearest(c, max) { let best = null, bd = max; round.slots.forEach((s) => { if (s.done) return; const d = Math.hypot(c.x - s.cx, c.y - s.cy); if (d < bd) { bd = d; best = s; } }); return best; }
  function select(pal) {
    if (pal.done) return;
    if (sel && sel !== pal) sel.el.classList.remove('sel');
    sel = sel === pal ? null : pal;
    pal.el.classList.toggle('sel', !!sel);
    if (sel) { JP.sfx.pick(); if (showGlow()) round.slots.forEach((s) => s.el.classList.toggle('hint', !s.done && s.id === pal.id)); }
    else round.slots.forEach((s) => s.el.classList.remove('hint'));
    armIdle();
  }
  function goHome(pal) { pal.el.style.left = pal.home.x + 'px'; pal.el.style.top = pal.home.y + 'px'; }

  function tryDrop(pal, slot) {
    round.slots.forEach((s) => s.el.classList.remove('hint'));
    if (sel) { sel.el.classList.remove('sel'); sel = null; }
    if (slot.done) { goHome(pal); return; }
    if (slot.id === pal.id) {
      pal.done = true; slot.done = true; round.filled++;
      pal.el.style.transition = 'left .25s ease, top .25s ease, width .25s, height .25s, opacity .2s .2s';
      pal.el.style.left = slot.x + 'px'; pal.el.style.top = slot.y + 'px'; pal.el.style.width = slot.w + 'px'; pal.el.style.height = slot.h + 'px'; pal.el.style.opacity = '0';
      setTimeout(() => { pal.el.remove(); slot.el.classList.add('filled'); }, 260);
      JP.sfx.pop(); setTimeout(JP.sfx.sparkle, 120);
      stars(slot.cx, slot.y + 10);
      JP.judePose(jude(), 'hop', 600);
      if (round.filled === round.n) finish(); else armIdle();
    } else {
      round.missesThis++;
      JP.sfx.boing(); JP.judePose(jude(), 'tiltq', 1000);
      pal.el.classList.remove('wig'); void pal.el.offsetWidth; pal.el.classList.add('wig');
      setTimeout(() => { pal.el.classList.remove('wig'); goHome(pal); }, 420);
    }
  }

  function stars(x, y) {
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('div'); s.className = 'star';
      s.style.left = (x - 23 + (i - 1.5) * 46) + 'px'; s.style.top = (y + (i % 2) * 30) + 'px'; s.style.animationDelay = (i * 0.08) + 's';
      s.innerHTML = '<svg viewBox="0 0 40 40"><path d="M20 2 l5 12 l13 1 l-10 9 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -9 l13 -1 Z" fill="#f6c933" stroke="#d99a1a" stroke-width="1.5"/></svg>';
      $('moment').appendChild(s); setTimeout(() => s.remove(), 1300);
    }
  }

  // ---- wenk: Jude blaf, die dier en sy skaduwee flikker, en die vinger sleep dit soontoe ----
  function hidePaw() { JP.hint.stop(); }
  function hint() {
    if (!round || round.filled === round.n) return;
    const pal = round.pals.find((p) => !p.done); if (!pal) return;
    const slot = round.slots.find((s) => s.id === pal.id);
    JP.hint.stop();
    JP.judePose(jude(), 'bark', 900); JP.sfx.woof();
    JP.hint.flash([pal.el, slot.el]);
    JP.hint.drag(center(pal), { x: slot.cx, y: slot.cy }, round.srcOf[pal.id], pal.w, pal.h, 1900);
    armIdle(14000);
  }
  function demo() { JP.markSeen('skadu'); hint(); }
  function armIdle(ms) { clearTimeout(idleT); idleT = setTimeout(hint, ms || 9000); }

  // ---- klaar: snaakse oomblik, dan kom die volgende prent vanself ----
  function clearEnd() { endT.forEach(clearTimeout); endT = []; }
  function later(fn, ms) { endT.push(setTimeout(fn, ms)); }
  function finish() {
    clearTimeout(idleT); clearEnd(); JP.hint.stop();
    const up = ad.record(round.missesThis).up;
    later(() => { JP.sfx.tada(); JP.judePose(jude(), 'jump', 2200); }, 350);
    // 'n snaakse oomblik net as die kind 'n vlak opskuif
    const next = up ? 3700 : 2000;
    if (up) later(JP.moment, 900);
    later(() => { $('slots').classList.add('leave'); $('tray').classList.add('leave'); }, next);
    later(() => { newRound(); $('slots').classList.add('enter'); $('tray').classList.add('enter'); }, next + 550);
  }

  JP.skadu = {
    start: () => { ad = JP.adapt('skadu'); if (!jude().firstChild) jude().innerHTML = JP.judeSVG(''); newRound(); },
    stop: () => { clearTimeout(idleT); clearEnd(); hidePaw(); $('moment').innerHTML = ''; },
    newRound
  };
})();
