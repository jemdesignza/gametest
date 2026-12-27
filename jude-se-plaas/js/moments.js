/* Jude se Plaas – snaakse oomblikke aan die einde van 'n rondte (gedeel deur al drie afdelings). */
(function () {
  const JP = window.JP;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let lastMoment = -1;
  const MOMENTS = [
    (m) => { m.innerHTML = '<div class="m-pud"></div><img class="m-img m-pig" src="img/animals/pig.webp" alt="">'; for (let i = 0; i < 10; i++) { const d = document.createElement('div'); d.className = 'm-drop'; d.style.left = (630 + (Math.random() * 60 - 30)) + 'px'; d.style.top = '600px'; d.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px'); d.style.setProperty('--dy', (-60 - Math.random() * 90) + 'px'); m.appendChild(d); } setTimeout(JP.sfx.splash, 1500); setTimeout(() => JP.voice('pig'), 1900); },
    (m) => { m.innerHTML = '<img class="m-img m-sheep" src="img/animals/sheep.webp" alt="">'; JP.sfx.whoosh(); setTimeout(() => JP.voice('sheep'), 600); setTimeout(JP.sfx.boing, 2200); },
    (m) => { m.innerHTML = '<img class="m-img m-hen" src="img/animals/hen.webp" alt="">'; for (let i = 0; i < 8; i++) { const f = document.createElement('div'); f.className = 'm-feather'; f.style.left = (560 + Math.random() * 160) + 'px'; f.style.top = (400 + Math.random() * 40) + 'px'; f.style.animationDelay = (Math.random() * 1.2) + 's'; f.style.background = pick(['#c9762e', '#a8521c', '#eea05a']); f.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); m.appendChild(f); } },
    (m) => { m.innerHTML = '<div class="m-streak"></div><img class="m-img m-duck" src="img/animals/duck.webp" alt="">'; setTimeout(JP.sfx.whoosh, 1000); setTimeout(() => JP.voice('duck'), 300); },
    (m) => { const t = document.createElement('div'); t.className = 'm-img m-tractor'; t.innerHTML = '<img src="img/animals/tractor.webp" alt="">'; m.appendChild(t); for (let i = 0; i < 6; i++) { const h = document.createElement('div'); h.className = 'm-heart'; h.style.left = (300 + i * 110) + 'px'; h.style.top = '470px'; h.style.animationDelay = (0.3 + i * 0.35) + 's'; h.innerHTML = '<svg viewBox="-12 -12 24 24"><path d="M0 6 C-12 -4 -6 -14 0 -7 C6 -14 12 -4 0 6 Z" fill="#ff6f8a"/></svg>'; m.appendChild(h); } },
    (m) => { m.innerHTML = '<div class="m-jude">' + JP.judeSVG('') + '</div>'; setTimeout(() => { const s = m.querySelector('.jude'); if (s) s.classList.add('roll'); JP.sfx.woof(); }, 200); }
  ];
  JP.moment = function () {
    let i; do { i = Math.floor(Math.random() * MOMENTS.length); } while (i === lastMoment && MOMENTS.length > 1);
    lastMoment = i; const m = document.getElementById('moment'); m.innerHTML = ''; MOMENTS[i](m);
  };
})();
