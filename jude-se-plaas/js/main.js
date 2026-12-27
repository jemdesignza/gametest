/* Jude se Plaas – skerms, taal, vlak, klank, volskerm, skaal na elke skerm. */
(function () {
  const JP = window.JP;
  const $ = (id) => document.getElementById(id);
  const KEY = 'jude-se-plaas.v1';

  JP.T = {
    af: { skadu: 'Skadu-Kraal', modder: 'Modderpaadjie', koor: 'Koor-Skure', soon: 'Binnekort!', again: 'Weer', farm: 'Plaas', rotate: 'Draai jou foon dwars', woof: 'Woef!', small: '3–4 jaar', big: '5–6 jaar', home: 'Terug na die plaas', sound: 'Klank', fs: 'Volskerm' },
    en: { skadu: 'Shadow Pen', modder: 'Mud Path', koor: 'Barn Choir', soon: 'Coming soon!', again: 'Again', farm: 'Farm', rotate: 'Turn your phone sideways', woof: 'Woof!', small: '3–4 years', big: '5–6 years', home: 'Back to the farm', sound: 'Sound', fs: 'Full screen' }
  };

  // ---- bewaar (die JEM Play-portaal hou localStorage per kind) ----
  const st = { lang: 'af', level: 'small', muted: false, demoSeen: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  JP.state = st;
  JP.save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  JP.t = (k) => JP.T[st.lang][k];
  JP.sfx.setMuted(st.muted);

  // ---- skaal die 1280×720-verhoog na enige skerm ----
  const stage = $('stage');
  JP.scale = 1;
  const fit = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const s = Math.min(w / 1280, h / 720);
    JP.scale = s;
    stage.style.transform = `scale(${s})`;
    stage.style.left = ((w - 1280 * s) / 2) + 'px';
    stage.style.top = ((h - 720 * s) / 2) + 'px';
    $('rotate').hidden = !(h > w * 1.15 && w < 900);
  };
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', () => setTimeout(fit, 200)); fit();
  JP.toStage = (e) => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / JP.scale, y: (e.clientY - r.top) / JP.scale }; };

  // ---- Jude op die plaas ----
  $('hubJude').innerHTML = JP.judeSVG('');
  document.body.insertAdjacentHTML('afterbegin', JP.judeDefs);
  JP.judePose = (box, pose, ms) => { const svg = box.querySelector('.jude'); if (!svg) return; svg.classList.remove('bark', 'jump', 'hop', 'tiltq', 'roll'); void svg.getBoundingClientRect(); if (pose) svg.classList.add(pose); clearTimeout(box._pt); if (pose) box._pt = setTimeout(() => svg.classList.remove(pose), ms || 1400); };
  let bubT;
  const say = (txt) => { const b = $('hubBubble'); b.textContent = txt; b.classList.add('show'); clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('show'), 1600); };

  // windpomp-wiel
  let blades = '<circle cx="0" cy="0" r="25" fill="none" stroke="#6e737b" stroke-width="2"/>';
  for (let i = 0; i < 12; i++) blades += `<path d="M3 -3 L25 -6 L25 6 L3 3 Z" fill="${i % 2 ? '#c4c8ce' : '#d3d6db'}" stroke="#7d828a" stroke-width="0.8" transform="rotate(${i * 30})"/>`;
  $('wheel').innerHTML = blades + '<circle cx="0" cy="0" r="4.5" fill="#5e626a"/>';

  // ---- tekste ----
  const paintText = () => {
    document.documentElement.lang = st.lang;
    const other = st.lang === 'af' ? 'en' : 'af';
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = JP.T[st.lang][el.dataset.t]; });
    document.querySelectorAll('[data-t2]').forEach((el) => { el.textContent = JP.T[other][el.dataset.t2]; });
    $('lAf').classList.toggle('on', st.lang === 'af'); $('lEn').classList.toggle('on', st.lang === 'en');
    $('lAf').setAttribute('aria-pressed', st.lang === 'af'); $('lEn').setAttribute('aria-pressed', st.lang === 'en');
    $('lvSmall').classList.toggle('on', st.level === 'small'); $('lvBig').classList.toggle('on', st.level === 'big');
    $('lvSmall').setAttribute('aria-label', JP.t('small')); $('lvBig').setAttribute('aria-label', JP.t('big'));
    $('homeBtn').setAttribute('aria-label', JP.t('home')); $('sndBtn').setAttribute('aria-label', JP.t('sound')); $('fsBtn').setAttribute('aria-label', JP.t('fs'));
    $('sndBtn').innerHTML = st.muted
      ? '<svg viewBox="0 0 32 32"><path d="M5 12 H11 L18 6 V26 L11 20 H5 Z" fill="#5a3a1c"/><path d="M22 11 L29 21 M29 11 L22 21" stroke="#c23a2f" stroke-width="3.4" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 32 32"><path d="M5 12 H11 L18 6 V26 L11 20 H5 Z" fill="#5a3a1c"/><path d="M22 11 q4 5 0 10 M25 7 q8 9 0 18" fill="none" stroke="#5a3a1c" stroke-width="3" stroke-linecap="round"/></svg>';
  };
  JP.paintText = paintText;

  // ---- skerms ----
  const painted = {};
  // klein kopie van die agtergrond vir die rande langs die verhoog (breë fone)
  const small = (c) => { try { const t = document.createElement('canvas'); t.width = 320; t.height = 180; t.getContext('2d').drawImage(c, 0, 0, 320, 180); return t.toDataURL('image/jpeg', 0.7); } catch (e) { return ''; } };
  JP.show = (id) => {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
    $('homeBtn').hidden = id === 'hub';
    $('langPill').style.display = id === 'hub' ? '' : 'none';
    if (id === 'hub' && !painted.hub) { JP.paintHub($('hubBg')); painted.hub = small($('hubBg')); }
    if (id === 'skadu') { if (!painted.skadu) { JP.paintSkadu($('skBg')); painted.skadu = small($('skBg')); } JP.skadu.start(); }
    else if (JP.skadu) JP.skadu.stop();
    $('wrapBg').style.backgroundImage = 'url(' + painted[id] + ')';
  };

  // ---- knoppies ----
  const tapSfx = () => JP.sfx.unlock();
  $('goSkadu').addEventListener('click', () => { tapSfx(); JP.sfx.pop(); JP.show('skadu'); });
  ['goModder', 'goKoor'].forEach((id) => $(id).addEventListener('click', () => { tapSfx(); JP.sfx.woof(); JP.judePose($('hubJude'), 'bark', 1100); say(JP.t('soon')); }));
  $('hubJude').addEventListener('click', () => { tapSfx(); JP.sfx.woof(); JP.judePose($('hubJude'), 'bark', 1100); say(JP.t('woof')); });
  $('homeBtn').addEventListener('click', () => { JP.sfx.pick(); JP.show('hub'); });
  $('lAf').addEventListener('click', () => { st.lang = 'af'; JP.save(); paintText(); });
  $('lEn').addEventListener('click', () => { st.lang = 'en'; JP.save(); paintText(); });
  const setLevel = (l) => { if (st.level === l) return; st.level = l; JP.save(); paintText(); JP.sfx.pick(); if ($('skadu').classList.contains('on')) JP.skadu.newRound(); };
  $('lvSmall').addEventListener('click', () => setLevel('small'));
  $('lvBig').addEventListener('click', () => setLevel('big'));
  $('sndBtn').addEventListener('click', () => { st.muted = !st.muted; JP.sfx.setMuted(st.muted); JP.save(); paintText(); if (!st.muted) JP.sfx.pick(); });

  // volskerm
  const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const paintFs = () => { $('fsBtn').innerHTML = `<svg viewBox="0 0 28 28" fill="none" stroke="#5a3a1c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="${fsOn() ? 'M11 4 V11 H4 M17 4 V11 H24 M11 24 V17 H4 M17 24 V17 H24' : 'M3 10 V3 H10 M18 3 H25 V10 M25 18 V25 H18 M10 25 H3 V18'}"/></svg>`; };
  $('fsBtn').hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  $('fsBtn').addEventListener('click', () => {
    const d = document, el = d.documentElement;
    try { const p = fsOn() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((n) => document.addEventListener(n, () => { paintFs(); setTimeout(fit, 100); }));
  paintFs();

  document.addEventListener('pointerdown', tapSfx, { once: true });
  paintText();
  JP.show('hub');
})();
