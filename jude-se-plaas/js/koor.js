/* Koor-Skure: luister na die klank en tik die dier wat dit maak.
   Vlak 1: 2 diere · 2: 3 diere · 3: 4 diere · 4: 3 diere wat amper eenders klink · 5: onthou 2 klanke in 'n ry.
   Elke klank kry 'n nuwe groep diere. */
(function () {
  const JP = window.JP;
  const $ = (id) => document.getElementById(id);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const POS = { 2: [470, 810], 3: [400, 640, 880], 4: [320, 533, 746, 960], 5: [290, 465, 640, 815, 990] };
  const SIZE = { 2: 260, 3: 250, 4: 215, 5: 185 };
  let ad = null, R = null, idleT = null, timers = [], lastIds = [];
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); JP.hint.stop(); };
  const jude = () => $('koJude');

  /* Elke klank kry sy eie nuwe groep diere, sodat die kind nie teen die laaste dier kan raai deur uitskakeling nie.
     'n Rondte = 3 groepe (vlak 5: 2 groepe met elk 2 klanke in 'n ry). */
  let lastTarget = null;
  function chooseGroup() {
    const K = JP.KOOR, lv = ad.level;
    const fresh = (list) => { const f = list.filter((id) => lastIds.indexOf(id) < 0); return f.length >= 4 ? f : list; };
    let ids;
    if (lv <= 3) ids = shuffle(fresh(K.small)).slice(0, lv + 1);
    else {
      const set = shuffle(pick(K.bigSets));
      ids = set.slice(0, lv === 4 ? 3 : 2);
      while (ids.length < (lv === 4 ? 3 : 4)) ids.push(pick(K.small.filter((x) => ids.indexOf(x) < 0 && set.indexOf(x) < 0)));
      ids = shuffle(ids);
    }
    lastIds = ids;
    const pool = ids.filter((x) => x !== lastTarget);
    const seq = lv === 5 ? shuffle(ids).slice(0, 2) : [pick(pool.length ? pool : ids)];
    lastTarget = seq[seq.length - 1];
    return { ids, seq };
  }

  function newRound() {
    clearAll(); $('moment').innerHTML = '';
    const n = ad.level === 5 ? 2 : 3;
    R = { groups: Array.from({ length: n }, chooseGroup), g: 0, got: 0, mist: 0, missQ: 0, busy: false, done: false };
    showGroup(true);
  }
  function showGroup(first) {
    const G = R.groups[R.g]; R.ids = G.ids; R.seq = G.seq.length > 1; R.got = 0; R.missQ = 0; R.busy = false;
    const st = $('koAnimals'); st.innerHTML = ''; st.classList.remove('leave', 'enter');
    if (!first) { void st.offsetWidth; st.classList.add('enter'); }
    const n = G.ids.length, w = SIZE[n], h = w * 0.8;
    R.els = {}; G.pics = G.pics || {};
    G.ids.forEach((id, i) => {
      G.pics[id] = G.pics[id] || JP.pic(id);
      const b = document.createElement('button'); b.className = 'koA';
      Object.assign(b.style, { width: w + 'px', height: h + 'px', left: (POS[n][i] - w / 2) + 'px', top: (500 - h * 0.9) + 'px' });
      b.innerHTML = '<div class="inner"><img alt="" src="' + G.pics[id] + '"></div><span class="badge"><svg viewBox="0 0 40 40"><path d="M20 2 l5 12 l13 1 l-10 9 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -9 l13 -1 Z" fill="#f6c933" stroke="#d99a1a" stroke-width="1.5"/></svg></span>';
      b.setAttribute('aria-label', JP.A[id][JP.state.lang]);
      b.addEventListener('click', () => tapAnimal(id));
      st.appendChild(b); R.els[id] = b;
    });
    paintChips();
    armIdle();
    if (first && !JP.hintSeen('koor')) later(() => { JP.markSeen('koor'); demo(); }, 900);
    else later(playQ, first ? 900 : 1000);
  }
  const target = () => R.groups[R.g].seq[R.got];
  function paintChips() {
    const ch = $('koChips'), seq = R.groups[R.g].seq;
    ch.hidden = !R.seq; if (!R.seq) return;
    ch.innerHTML = seq.map((id, i) => '<span class="chipq' + (i < R.got ? ' on' : '') + '">' + (i < R.got ? '<img alt="" src="' + (R.groups[R.g].pics || {})[id] + '">' : '<b>' + (i + 1) + '</b>') + '</span>').join('');
  }
  // speel die klank(e) van die huidige vraag
  function playQ(showWho) {
    if (!R || R.done) return;
    clearTimeout(idleT);
    const ids = R.groups[R.g].seq.slice(R.got);
    const btn = $('koListen'); btn.classList.add('playing');
    let t = 0;
    ids.forEach((id) => {
      later(() => { const G = R.groups[R.g]; G.takes = G.takes || {}; const len = JP.voice(id, G.takes[id]); G.takes[id] = JP.sfx.lastTake(id); if (showWho) glow(id, len); }, t);
      t += (dur(id) + 0.45) * 1000;
    });
    later(() => btn.classList.remove('playing'), t);
    armIdle(t + 9000);
    return t;
  }
  const dur = (id) => Math.max(0.6, JP.voiceLen(id));
  function glow(id, len) { const e = R.els[id]; if (!e) return; e.classList.add('glowing'); setTimeout(() => e.classList.remove('glowing'), Math.max(900, len * 1000)); }

  function tapAnimal(id) {
    JP.sfx.unlock(); JP.hint.stop(); clearTimeout(idleT);
    if (!R || R.done || R.busy) return;
    const e = R.els[id];
    if (id === target()) {
      R.missQ = 0; R.busy = true;
      hop(e); const len = JP.voice(id, (R.groups[R.g].takes || {})[id]); JP.sfx.sparkle(); e.classList.add('found');
      R.got++; paintChips();
      const groupDone = R.got >= R.groups[R.g].seq.length, last = groupDone && R.g >= R.groups.length - 1;
      JP.judePose(jude(), 'hop', 600);
      const wait = Math.min(1900, Math.max(1100, len * 1000 + 400));
      if (!groupDone) { later(() => { R.busy = false; armIdle(); }, 500); e.classList.remove('found'); return; }
      if (last) { later(() => { R.busy = false; finish(); }, wait); return; }
      // hierdie groep is klaar: hulle stap uit en 'n nuwe groep kom in
      later(() => { $('koAnimals').classList.add('leave'); }, wait);
      later(() => { R.g++; showGroup(false); }, wait + 520);
    } else {
      R.mist++; R.missQ++;
      e.classList.remove('wig'); void e.offsetWidth; e.classList.add('wig');
      JP.voice(id);   // die verkeerde dier sing sy eie klank – so leer hulle hom ook ken
      JP.judePose(jude(), 'tiltq', 1000);
      if (R.missQ >= 2) later(() => playQ(true), 1500); else armIdle();
    }
  }
  function hop(e) { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); setTimeout(() => e.classList.remove('hop'), 950); }

  function finish() {
    R.done = true; clearTimeout(idleT); JP.hint.stop();
    const up = ad.record(R.mist).up;
    JP.sfx.tada(); JP.judePose(jude(), 'jump', 2400);
    let next = 1800;
    // die koor of 'n snaakse oomblik net as die kind 'n vlak opskuif
    if (up && Math.random() < 0.6) { next = 4200;
      // die koor: al die diere sing saam, en Jude tjank saam
      later(() => { R.ids.forEach((id, i) => later(() => { JP.voice(id); hop(R.els[id]); }, i * 260)); }, 500);
      later(() => { JP.sfx.woof(); JP.judePose(jude(), 'bark', 1200); }, 500 + R.ids.length * 260 + 300);
      later(notes, 500);
    } else if (up) { later(JP.moment, 700); next = 4500; }
    later(() => { $('koAnimals').classList.add('leave'); }, next);
    later(() => { newRound(); $('koAnimals').classList.add('enter'); }, next + 550);
  }
  function notes() {
    const mo = $('moment');
    for (let i = 0; i < 9; i++) { const n = document.createElement('div'); n.className = 'm-note'; n.style.left = (300 + Math.random() * 680) + 'px'; n.style.top = (300 + Math.random() * 120) + 'px'; n.style.animationDelay = (Math.random() * 1.2) + 's';
      n.innerHTML = '<svg viewBox="0 0 30 40"><path d="M12 32 V6 l14 -4 v24" stroke="#fff4d6" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="8" cy="33" rx="7" ry="5.5" fill="#fff4d6"/><ellipse cx="22" cy="27" rx="7" ry="5.5" fill="#fff4d6"/></svg>'; mo.appendChild(n); setTimeout(() => n.remove(), 3400); }
  }

  // ---- wenke ----
  const stageP = (el) => { const r = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return { x: (r.left - s.left + r.width / 2) / JP.scale, y: (r.top - s.top + r.height / 2) / JP.scale }; };
  function demo() {
    // vinger tik die luidspreker, die klank speel, die regte dier flikker en die vinger tik hom
    JP.judePose(jude(), 'bark', 900); JP.sfx.woof();
    const lp = stageP($('koListen'));
    const at = JP.hint.tap(lp, 900, () => { const t = playQ(); later(() => { const e = R.els[target()]; JP.hint.flash([e]); JP.hint.tap(stageP(e.querySelector('img')), 400); }, Math.min(t, 1800)); });
    armIdle(at + 12000);
  }
  function hint() {
    if (!R || R.done || R.busy) return;
    JP.hint.stop(); JP.judePose(jude(), 'bark', 900); JP.sfx.woof();
    JP.hint.tap(stageP($('koListen')), 900, () => playQ(R.missQ >= 2));
    armIdle(15000);
  }
  function armIdle(ms) { clearTimeout(idleT); idleT = setTimeout(hint, ms || 9000); }

  $('koListen').addEventListener('click', () => { JP.sfx.unlock(); JP.hint.stop(); if (R && !R.done) playQ(R.missQ >= 2); });

  JP.koor = {
    start: () => { ad = JP.adapt('koor'); if (!jude().firstChild) jude().innerHTML = JP.judeSVG(''); newRound(); },
    stop: () => { clearAll(); $('moment').innerHTML = ''; },
    _R: () => R, _target: () => target()
  };
})();
