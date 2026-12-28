/* Jude se Plaas – die wys-vinger. Die kinders kan nie lees nie, so 'n hand wys wat om te doen:
   tik op iets, of sleep 'n (deurskynende) dier na sy plek. Dinge wat bymekaar hoort, flikker saam. */
(function () {
  const JP = window.JP;
  const $ = (id) => document.getElementById(id);
  const TIP = { x: 30, y: 6 };   // waar die vingerpunt in die prentjie is
  let timers = [];
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const f = () => $('finger'), g = () => $('ghost');
  const place = (el, p, dx, dy) => { el.style.left = (p.x - dx) + 'px'; el.style.top = (p.y - dy) + 'px'; };

  const H = JP.hint = {
    stop() {
      timers.forEach(clearTimeout); timers = [];
      const fi = f(), gh = g(); if (!fi) return;
      fi.className = ''; gh.style.opacity = '0'; gh.className = '';
      document.querySelectorAll('.flash').forEach((e) => e.classList.remove('flash'));
    },
    busy: () => timers.length > 0,
    // laat dinge saam flikker
    flash(els, ms) {
      els = els.filter(Boolean);
      els.forEach((e) => { e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); });
      later(() => els.forEach((e) => e.classList.remove('flash')), ms || 1900);
    },
    // vinger tik op 'n punt (verhoog-koördinate)
    tap(p, at, then) {
      at = at || 0;
      later(() => { const fi = f(); fi.className = ''; fi.style.transition = 'none'; place(fi, { x: p.x + 40, y: p.y + 60 }, TIP.x, TIP.y); void fi.offsetWidth;
        fi.style.transition = ''; fi.className = 'show'; place(fi, p, TIP.x, TIP.y); }, at);
      later(() => { f().classList.add('press'); JP.sfx.tap(); }, at + 650);
      later(() => { f().classList.remove('press'); if (then) then(); }, at + 950);
      later(() => { f().className = ''; }, at + 1500);
      return at + 1500;
    },
    // vinger trek 'n paadjie deur 'n paar punte
    trace(pts, at) {
      at = at || 0; if (!pts.length) return at;
      later(() => { const fi = f(); fi.className = ''; fi.style.transition = 'none'; place(fi, pts[0], TIP.x, TIP.y); void fi.offsetWidth; fi.style.transition = ''; fi.className = 'show'; }, at);
      later(() => { f().classList.add('press'); JP.sfx.tap(); }, at + 450);
      pts.slice(1).forEach((p, i) => later(() => { const fi = f(); fi.className = 'show press glide'; place(fi, p, TIP.x, TIP.y); }, at + 750 + i * 560));
      const end = at + 750 + (pts.length - 1) * 560 + 300;
      later(() => { f().classList.remove('press'); }, end);
      later(() => { f().className = ''; }, end + 450);
      return end + 450;
    },
    // vinger sleep 'n deurskynende dier van "from" na "to"
    drag(from, to, src, w, h, at) {
      at = at || 0;
      later(() => {
        const fi = f(), gh = g();
        fi.className = ''; fi.style.transition = 'none'; gh.style.transition = 'none';
        place(fi, from, TIP.x, TIP.y);
        gh.innerHTML = '<img alt="" src="' + src + '">'; gh.style.width = w + 'px'; gh.style.height = h + 'px'; place(gh, from, w / 2, h / 2); gh.style.opacity = '0';
        void fi.offsetWidth; fi.style.transition = ''; fi.className = 'show';
      }, at);
      later(() => { f().classList.add('press'); g().style.transition = 'opacity .25s'; g().style.opacity = '.75'; JP.sfx.pick(); }, at + 500);
      later(() => {
        const fi = f(), gh = g();
        fi.className = 'show press slow'; gh.style.transition = 'left 1.3s ease-in-out, top 1.3s ease-in-out, opacity .25s';
        place(fi, to, TIP.x, TIP.y); place(gh, to, w / 2, h / 2);
      }, at + 800);
      later(() => { f().classList.remove('press'); g().style.opacity = '0'; JP.sfx.tap(); }, at + 2250);
      later(() => { f().className = ''; }, at + 2700);
      return at + 2700;
    }
  };
  JP.hintSeen = (game) => { JP.state.seen = JP.state.seen || {}; return !!JP.state.seen[game]; };
  JP.markSeen = (game) => { JP.state.seen = JP.state.seen || {}; JP.state.seen[game] = true; JP.save(); };
})();
