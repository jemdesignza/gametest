/* Jude se Plaas – geverfde agtergronde (canvas). Elke skerm word een keer geverf. */
(function () {
  const JP = window.JP = window.JP || {};
  function prep(el) { const K = Math.min(2, Math.max(1, (window.devicePixelRatio || 1))); el.width = 1280 * K; el.height = 720 * K; return K; }
  JP.paintHub = function (el) {
    const K = prep(el);

    const ctx = el.getContext('2d');
    const W = 1280, H = 720, TAU = Math.PI * 2;
    ctx.setTransform(K, 0, 0, K, 0, 0);
    let seed = 20261219;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = (a, b) => a + (b - a) * rnd();
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ell = (x, y, rx, ry, c, rot) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0.1), Math.max(ry, 0.1), rot || 0, 0, TAU); ctx.fill(); };
    const circ = (x, y, r, c) => ell(x, y, r, r, c);
    const line = (x1, y1, x2, y2, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const lin = (x1, y1, x2, y2, stops) => { const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    const rad = (x1, y1, r1, x2, y2, r2, stops) => { const g = ctx.createRadialGradient(x1, y1, r1, x2, y2, r2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    ctx.lineCap = 'round';

    // ---------- sky ----------
    ctx.fillStyle = lin(0, 0, 0, 440, [[0, '#4fa6e2'], [0.45, '#94cdf0'], [0.82, '#e4eedb'], [1, '#f6ebc4']]);
    ctx.fillRect(0, 0, W, 460);
    ctx.fillStyle = rad(1030, 96, 0, 1030, 96, 460, [[0, 'rgba(255,249,220,0.98)'], [0.12, 'rgba(255,244,200,0.75)'], [0.4, 'rgba(255,240,190,0.25)'], [1, 'rgba(255,240,190,0)']]);
    ctx.fillRect(0, 0, W, 520);
    circ(1030, 96, 32, '#fffbe8');

    const cloud = (cx, cy, w, h) => {
      const puffs = [];
      for (let i = 0; i < 46; i++) {
        const u = R(-1, 1), top = 1 - u * u;
        puffs.push([cx + u * w / 2, cy + R(-h * 0.55 * top, h * 0.22), R(h * 0.26, h * 0.52) * (0.5 + 0.5 * top)]);
      }
      puffs.forEach((p) => ell(p[0], p[1] + p[2] * 0.4, p[2] * 1.05, p[2] * 0.75, 'rgba(160,186,214,0.28)'));
      puffs.forEach((p) => {
        ctx.fillStyle = rad(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, 0, p[0], p[1], p[2], [[0, 'rgba(255,255,255,1)'], [0.65, 'rgba(248,251,255,0.92)'], [1, 'rgba(232,240,250,0)']]);
        ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill();
      });
    };
    cloud(300, 104, 320, 68); cloud(690, 64, 210, 46); cloud(860, 150, 200, 40); cloud(500, 186, 150, 30);

    // ---------- far hills ----------
    const farY = (x) => 298 + 16 * Math.sin(x * 0.006 + 1) + 9 * Math.sin(x * 0.019 + 2);
    ctx.beginPath(); ctx.moveTo(0, 460); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, farY(x)); ctx.lineTo(W, 460); ctx.closePath();
    ctx.fillStyle = lin(0, 280, 0, 380, [[0, '#a9c997'], [1, '#93bb6c']]); ctx.fill();
    for (let i = 0; i < 40; i++) {
      const x = R(-40, W), w = R(40, 120), y0 = farY(x) + R(4, 34);
      ctx.globalAlpha = 0.5;
      poly([[x, y0], [x + w, y0 - R(2, 8)], [x + w + R(-10, 10), y0 + R(10, 22)], [x + R(-10, 10), y0 + R(12, 24)]], pick(['#bfd48e', '#cdd98f', '#ddd08a', '#a9c47e', '#b9d39a', '#d8c47a']));
    }
    ctx.globalAlpha = 1;
    for (let x = 0; x < W; x += R(4, 11)) { if (rnd() < 0.3) continue; circ(x, farY(x) - R(1, 5), R(3, 7), pick(['#6f9a5c', '#7ca664', '#5f8c50', '#86ad6c'])); }
    ctx.fillStyle = lin(0, 280, 0, 360, [[0, 'rgba(236,243,236,0.4)'], [1, 'rgba(236,243,236,0)']]); ctx.fillRect(0, 260, W, 110);

    // ---------- mid hills ----------
    const midY = (x) => 338 + 20 * Math.sin(x * 0.0042 + 4) + 7 * Math.sin(x * 0.014 + 1);
    ctx.beginPath(); ctx.moveTo(0, 470); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, midY(x)); ctx.lineTo(W, 470); ctx.closePath();
    ctx.fillStyle = lin(0, 320, 0, 420, [[0, '#9ac860'], [1, '#79ab44']]); ctx.fill();
    for (let i = 0; i < 3200; i++) { const x = R(0, W), y = midY(x) + R(0, 90); line(x, y, x + R(-1, 1), y - R(2, 4), pick(['#8dbd52', '#a6d164', '#77a842', '#b4d872']), 1); }
    for (let x = 0; x < W; x += R(9, 20)) { if (Math.sin(x * 0.011) > 0.35) continue; const y = midY(x); for (let k = 0; k < 4; k++) circ(x + R(-7, 7), y - R(0, 9), R(4, 10), pick(['#4a7a30', '#5a8c3a', '#6b9e44', '#78ab4c'])); }
    const cowTiny = (x, y) => {
      ell(x, y + 4, 10, 2, 'rgba(30,60,20,0.3)');
      line(x - 6, y, x - 6, y + 5, '#3a3030', 1.6); line(x + 5, y, x + 5, y + 5, '#3a3030', 1.6);
      ell(x, y - 2, 9, 5, '#f4f0ea'); ell(x - 3, y - 3, 3.5, 2.5, '#2a2424'); ell(x + 4, y - 1, 2.5, 2, '#2a2424');
      ell(x + 10, y - 5, 3.2, 2.6, '#2a2424');
    };
    cowTiny(330, 360); cowTiny(362, 366); cowTiny(820, 352);

    // ---------- windpomp tower ----------
    ctx.strokeStyle = '#5e626a'; ctx.lineWidth = 2.2;
    line(500, 384, 517, 238, '#5e626a', 2.4); line(540, 384, 523, 238, '#5e626a', 2.4);
    for (let k = 0; k < 6; k++) { const y1 = 384 - k * 24, y2 = y1 - 24, t1 = k / 6, t2 = (k + 1) / 6; const l1 = 500 + 17 * t1, r1 = 540 - 17 * t1, l2 = 500 + 17 * t2, r2 = 540 - 17 * t2; line(l1, y1, r2, y2, '#7d828a', 1.2); line(r1, y1, l2, y2, '#7d828a', 1.2); line(l2, y2, r2, y2, '#7d828a', 1.2); }
    line(520, 240, 520, 384, '#7d828a', 1.4);
    ell(520, 384, 30, 5, 'rgba(40,60,20,0.25)');
    // dam / water trough
    ell(468, 388, 34, 7, '#6f8f95'); ell(468, 386, 30, 5, '#a9d4e6'); ell(460, 385, 10, 1.5, 'rgba(255,255,255,0.7)');

    // ---------- wheat ----------
    const wheatTop = (x) => 374 + 9 * Math.sin(x * 0.005 + 0.5) + 4 * Math.sin(x * 0.02);
    ctx.beginPath(); ctx.moveTo(0, 460); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, wheatTop(x)); ctx.lineTo(W, 460); ctx.closePath();
    ctx.fillStyle = lin(0, 364, 0, 450, [[0, '#f3d47a'], [1, '#d6a03a']]); ctx.fill();
    for (let y = 364; y < 452; y += 2) {
      const s = clamp((y - 364) / 88, 0, 1);
      for (let x = R(0, 3); x < W; x += R(2, 4) * (1.25 - s * 0.5)) {
        if (y < wheatTop(x) + 3) continue;
        const h = 3 + s * 10;
        line(x, y, x + R(-1.5, 1.5) + s * 1.5, y - h, pick(['#f8e08e', '#ecc65e', '#dcaa42', '#c8922e', '#fbeab4', '#e4b54c']), 0.7 + s * 0.9);
      }
    }
    ctx.globalAlpha = 0.18;
    for (let k = 0; k < 5; k++) { ctx.strokeStyle = '#fff6cf'; ctx.lineWidth = 3; ctx.beginPath(); const y0 = 392 + k * 11; for (let x = 0; x <= W; x += 10) { const y = y0 + 4 * Math.sin(x * 0.02 + k); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.globalAlpha = 1;

    // ---------- meadow ----------
    const meadowTop = (x) => 436 + 7 * Math.sin(x * 0.004 + 2) + 3 * Math.sin(x * 0.03);
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, meadowTop(x)); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = lin(0, 430, 0, H, [[0, '#9fd052'], [0.45, '#6fae35'], [1, '#3b7420']]); ctx.fill();
    for (let i = 0; i < 30; i++) { const x = R(0, W), y = R(452, 700), rx = R(60, 200); ell(x, y, rx, rx * 0.22, rnd() < 0.55 ? 'rgba(226,244,140,0.17)' : 'rgba(25,60,15,0.12)'); }

    // ---------- silo ----------
    ctx.fillStyle = lin(1186, 0, 1246, 0, [[0, '#e6e8eb'], [0.45, '#c3c6cc'], [1, '#868a92']]); ctx.fillRect(1186, 196, 60, 238);
    for (let y = 222; y < 432; y += 28) line(1186, y, 1246, y, 'rgba(90,94,102,0.55)', 1.5);
    for (let i = 0; i < 14; i++) { const x = R(1190, 1242); ctx.globalAlpha = 0.18; line(x, R(230, 300), x + R(-1, 1), R(320, 430), '#8a5a2c', R(2, 5)); }
    ctx.globalAlpha = 1;
    line(1194, 200, 1194, 432, '#6e737b', 1.4); line(1202, 200, 1202, 432, '#6e737b', 1.4);
    for (let y = 206; y < 432; y += 9) line(1194, y, 1202, y, '#6e737b', 1);
    ctx.beginPath(); ctx.ellipse(1216, 196, 31, 28, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = rad(1204, 178, 2, 1216, 196, 34, [[0, '#e9ebee'], [1, '#8f939b']]); ctx.fill();

    // ---------- barn ----------
    const front = [[880, 436], [880, 266], [912, 204], [1000, 164], [1088, 204], [1120, 266], [1120, 436]];
    poly([[1120, 266], [1170, 258], [1170, 428], [1120, 436]], '#8e2520');
    for (let x = 1126; x < 1170; x += 10) line(x, 262, x, 432, 'rgba(60,12,8,0.4)', 1.2);
    poly([[1000, 158], [1094, 200], [1128, 270], [1178, 260], [1144, 192], [1050, 150]], '#55565f');
    ctx.save(); ctx.beginPath(); ctx.moveTo(1000, 158); ctx.lineTo(1094, 200); ctx.lineTo(1128, 270); ctx.lineTo(1178, 260); ctx.lineTo(1144, 192); ctx.lineTo(1050, 150); ctx.closePath(); ctx.clip();
    for (let k = 0; k < 16; k++) { const t = k / 16; const ax = 1000 + 94 * t * 1.0, ay = 158 + 42 * t; line(ax, ay, ax + 50, ay - 8, 'rgba(30,30,36,0.5)', 1.2); }
    for (let k = 0; k < 10; k++) { const t = k / 10; const ax = 1094 + 34 * t, ay = 200 + 70 * t; line(ax, ay, ax + 50, ay - 10, 'rgba(30,30,36,0.5)', 1.2); }
    ctx.fillStyle = lin(1000, 150, 1178, 270, [[0, 'rgba(255,255,255,0.12)'], [1, 'rgba(0,0,0,0.15)']]); ctx.fillRect(990, 140, 200, 140);
    ctx.restore();
    poly(front, lin(880, 0, 1120, 0, [[0, '#dc4a3c'], [0.6, '#c93a2f'], [1, '#a82d24']]));
    ctx.save(); ctx.beginPath(); ctx.moveTo(front[0][0], front[0][1]); front.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.clip();
    for (let x = 888; x < 1120; x += 12) line(x, 160, x, 436, 'rgba(110,24,18,0.38)', 1.3);
    for (let i = 0; i < 380; i++) { const x = R(882, 1118), y = R(170, 434); line(x, y, x, y + R(3, 12), rnd() < 0.5 ? 'rgba(255,215,195,0.1)' : 'rgba(70,10,6,0.14)', R(1, 3)); }
    ctx.fillStyle = lin(0, 160, 0, 300, [[0, 'rgba(60,10,6,0.3)'], [1, 'rgba(60,10,6,0)']]); ctx.fillRect(870, 150, 260, 150);
    ctx.restore();
    ctx.strokeStyle = '#f5f0e6'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(870, 272); ctx.lineTo(906, 200); ctx.lineTo(1000, 157); ctx.lineTo(1094, 200); ctx.lineTo(1130, 272); ctx.stroke();
    line(883, 270, 883, 436, '#f5f0e6', 6); line(1117, 270, 1117, 436, '#f5f0e6', 6); line(880, 268, 1120, 268, '#f5f0e6', 5);
    // loft
    ctx.fillStyle = '#2e140e'; ctx.fillRect(976, 196, 48, 46);
    for (let i = 0; i < 40; i++) { const x = R(978, 1022); line(x, 242, x + R(-4, 4), R(226, 238), pick(['#e8c25f', '#d6a84a', '#f2d47e']), 1.4); }
    ctx.strokeStyle = '#f5f0e6'; ctx.lineWidth = 5; ctx.strokeRect(976, 196, 48, 46);
    // big door opening
    ctx.fillStyle = lin(0, 318, 0, 436, [[0, '#1e0c08'], [1, '#3a1c10']]); ctx.fillRect(950, 318, 100, 118);
    for (let i = 0; i < 70; i++) { const x = R(954, 1046); line(x, 436, x + R(-6, 6), R(408, 426), pick(['#e8c25f', '#c99634', '#f2d47e']), 1.5); }
    ctx.fillStyle = 'rgba(255,220,140,0.08)'; ctx.fillRect(950, 318, 100, 118);
    ctx.strokeStyle = '#f5f0e6'; ctx.lineWidth = 6; ctx.strokeRect(950, 318, 100, 118);
    const doorPanel = (x) => { ctx.fillStyle = '#c23a2f'; ctx.fillRect(x, 322, 34, 112); for (let k = x + 6; k < x + 34; k += 9) line(k, 322, k, 434, 'rgba(110,24,18,0.35)', 1); ctx.strokeStyle = '#f5f0e6'; ctx.lineWidth = 4; ctx.strokeRect(x, 322, 34, 112); line(x, 322, x + 34, 434, '#f5f0e6', 4); line(x + 34, 322, x, 434, '#f5f0e6', 4); };
    doorPanel(908); doorPanel(1058);
    circ(1000, 304, 5, '#ffd77a'); circ(1000, 304, 12, 'rgba(255,215,120,0.25)');
    ell(1030, 440, 180, 9, 'rgba(25,45,10,0.35)');

    // ---------- kraal + shadow board ----------
    for (let x = 100; x <= 490; x += 48) { ctx.fillStyle = lin(x - 6, 0, x + 6, 0, [[0, '#6b4223'], [0.5, '#8a5a32'], [1, '#5a3519']]); ctx.fillRect(x - 6, 360, 12, 118); }
    [384, 414].forEach((y) => { ctx.fillStyle = lin(0, y - 6, 0, y + 6, [[0, '#a87446'], [1, '#6e4424']]); ctx.fillRect(96, y - 6, 400, 12); });
    const plank = (x, y, w, h) => {
      ctx.fillStyle = lin(0, y, 0, y + h, [[0, '#cf9a66'], [0.5, '#b98450'], [1, '#93603a']]); ctx.fillRect(x, y, w, h);
      for (let k = 0; k < 5; k++) { ctx.strokeStyle = 'rgba(90,50,20,0.28)'; ctx.lineWidth = 1.2; ctx.beginPath(); const yy = y + 6 + k * (h - 12) / 4; for (let xx = x; xx <= x + w; xx += 8) { const v = yy + 2 * Math.sin(xx * 0.05 + k * 2); if (xx === x) ctx.moveTo(xx, v); else ctx.lineTo(xx, v); } ctx.stroke(); }
      ell(x + R(40, w - 40), y + h / 2, 6, 3, 'rgba(90,50,20,0.45)');
      circ(x + 10, y + h / 2, 2.2, '#4a4a50'); circ(x + w - 10, y + h / 2, 2.2, '#4a4a50');
      line(x, y + h, x + w, y + h, 'rgba(60,30,10,0.6)', 2);
    };
    ctx.fillStyle = '#5a3519'; ctx.fillRect(160, 440, 18, 70); ctx.fillRect(422, 440, 18, 70);
    plank(150, 300, 300, 50); plank(150, 350, 300, 50); plank(150, 400, 300, 50);

    // ---------- mud path ----------
    const pc = (y) => { const t = (y - 430) / 290; return 652 + 28 * Math.sin(t * 6.2 + 0.2) - 6 * t; };
    const pw = (y) => { const t = (y - 430) / 290; return 9 + t * t * 92 + t * 6; };
    ctx.beginPath(); for (let y = 430; y <= 724; y += 4) ctx.lineTo(pc(y) - pw(y), y); for (let y = 724; y >= 430; y -= 4) ctx.lineTo(pc(y) + pw(y), y); ctx.closePath();
    ctx.fillStyle = lin(0, 430, 0, 720, [[0, '#a07650'], [1, '#7a4e2b']]); ctx.fill();
    for (let i = 0; i < 2600; i++) { const y = R(432, 720), t = (y - 430) / 290; const x = pc(y) + R(-0.95, 0.95) * pw(y); const l = R(2, 7) * (0.4 + t); line(x - l / 2, y, x + l / 2, y + R(-0.6, 0.6), pick(['#9b6a3e', '#7a4c2a', '#ab7e50', '#6b4224', '#8c5c34']), 0.8 + t * 1.6); }
    [-0.42, 0.42].forEach((o) => { for (let y = 436; y < 720; y += 4) { const t = (y - 430) / 290; line(pc(y) + o * pw(y), y, pc(y + 4) + o * pw(y + 4), y + 4, 'rgba(70,40,20,0.45)', 0.6 + t * 4); } });
    const puddle = (y, rx) => {
      const x = pc(y) + rx * 0.08, ry = rx * 0.34;
      for (let i = 0; i < 18; i++) { const a = R(0, TAU), d = R(1.05, 1.5); const r = R(1.5, 4) * (rx / 30); ell(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, r * 1.4, r, pick(['#4a2c14', '#5a3618', '#3e2410'])); }
      ell(x, y + ry * 0.15, rx * 1.22, ry * 1.25, '#5a3a1e');
      ell(x, y, rx * 1.12, ry * 1.12, '#3a2210');
      ell(x, y, rx, ry, rad(x - rx * 0.3, y - ry * 0.5, 0, x, y, rx, [[0, '#7a4a24'], [0.55, '#5a3416'], [1, '#3a200c']]));
      ctx.strokeStyle = 'rgba(160,110,70,0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x + rx * 0.15, y + ry * 0.1, rx * 0.55, ry * 0.5, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x + rx * 0.15, y + ry * 0.1, rx * 0.28, ry * 0.25, 0, 0, TAU); ctx.stroke();
      ell(x - rx * 0.4, y - ry * 0.35, rx * 0.32, ry * 0.18, 'rgba(255,240,215,0.55)', -0.1);
      ell(x + rx * 0.45, y - ry * 0.2, rx * 0.12, ry * 0.1, 'rgba(255,240,215,0.45)');
      [[-0.15, 0.2, 0.09], [0.35, 0.35, 0.07], [0.1, -0.15, 0.06]].forEach((b) => { const bx = x + b[0] * rx, by = y + b[1] * ry, br = b[2] * rx; circ(bx, by, br, '#8a5a30'); circ(bx - br * 0.35, by - br * 0.35, br * 0.35, 'rgba(255,240,215,0.8)'); });
    };
    puddle(548, 24); puddle(655, 48);
    for (let i = 0; i < 50; i++) { const y = R(440, 715), side = rnd() < 0.5 ? -1 : 1, t = (y - 430) / 290; const x = pc(y) + side * pw(y) * R(0.82, 1.02); const r = R(1.5, 4) * (0.5 + t); ell(x, y, r * 1.3, r, pick(['#9a958c', '#b5afa4', '#7d786f'])); ell(x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.3, 'rgba(255,255,255,0.35)'); }
    const paw = (x, y, s) => { ell(x, y, 3.2 * s, 2.4 * s, 'rgba(70,40,18,0.75)'); [-1.0, -0.35, 0.35, 1.0].forEach((o, k) => circ(x + o * 3.2 * s, y - (k === 0 || k === 3 ? 2.8 : 3.8) * s, 1.1 * s, 'rgba(70,40,18,0.75)')); };
    [708, 676, 616, 584, 556, 524, 500, 476, 458].forEach((y, k) => { const t = (y - 430) / 290; paw(pc(y) + (k % 2 ? 0.22 : -0.22) * pw(y), y, 0.6 + t * 1.3); });
    const onPath = (x, y) => y > 430 && Math.abs(x - pc(y)) < pw(y) * 0.82;

    // ---------- round bales ----------
    const bale = (x, y, r) => {
      const L = r * 1.25, fx = x, bx = x + L;
      ell(x + L * 0.55, y + r * 0.92, r * 1.7, r * 0.2, 'rgba(25,45,10,0.45)');
      ctx.fillStyle = lin(0, y - r, 0, y + r, [[0, '#f2d37a'], [0.55, '#d8aa48'], [1, '#a87a2a']]);
      ctx.beginPath(); ctx.moveTo(fx, y - r); ctx.lineTo(bx, y - r); ctx.ellipse(bx, y, r * 0.38, r, 0, -Math.PI / 2, Math.PI / 2); ctx.lineTo(fx, y + r); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      for (let i = 0; i < 160; i++) { const yy = R(y - r, y + r); const xx = R(fx, bx); line(xx, yy, xx + R(6, 14), yy + R(-1, 1), pick(['#f8de8e', '#c99634', '#e2b852', '#b98a2e']), 1.1); }
      [0.35, 0.72].forEach((t) => { ctx.strokeStyle = 'rgba(120,80,30,0.85)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(fx + L * t, y, r * 0.38, r, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); });
      ctx.fillStyle = lin(0, y - r, 0, y - r * 0.5, [[0, 'rgba(255,245,200,0.45)'], [1, 'rgba(255,245,200,0)']]); ctx.fillRect(fx, y - r, L + r, r * 0.5);
      ctx.restore();
      ell(fx, y, r * 0.72, r, rad(fx - r * 0.25, y - r * 0.35, 2, fx, y, r, [[0, '#f6dc8e'], [0.7, '#dcae4c'], [1, '#b8892e']]));
      ctx.strokeStyle = 'rgba(140,95,30,0.85)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let a = 0; a < 7 * TAU; a += 0.12) { const rr = a / (7 * TAU); const px = fx + Math.cos(a) * r * 0.7 * rr, py = y + Math.sin(a) * r * 0.97 * rr; if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.stroke();
      for (let i = 0; i < 40; i++) { const a = R(0, TAU), d = R(0.2, 0.95); line(fx + Math.cos(a) * r * 0.7 * d, y + Math.sin(a) * r * d, fx + Math.cos(a) * r * 0.7 * d + R(-3, 3), y + Math.sin(a) * r * d + R(-3, 3), 'rgba(255,240,190,0.6)', 1); }
      ctx.strokeStyle = 'rgba(110,75,25,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(fx, y, r * 0.72, r, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < 26; i++) { const xx = R(fx - r * 0.6, bx + r * 0.3), yy = y + r * R(0.82, 1.0); line(xx, yy + 2, xx + R(-3, 3), yy - R(6, 14), pick(['#5a9a2e', '#7fbd3e', '#3f7a22']), 1.6); }
    };

    // ---------- sheep ----------
    const sheep = (x, y, s, flip) => {
      const f = flip ? -1 : 1;
      ell(x, y + 16 * s, 30 * s, 5 * s, 'rgba(25,50,10,0.32)');
      [-14, -5, 6, 15].forEach((o) => line(x + o * s, y + 4 * s, x + o * s, y + 17 * s, '#3b3236', 4 * s));
      for (let i = 0; i < 26; i++) { const a = R(0, TAU), d = Math.sqrt(rnd()); const px = x + Math.cos(a) * 22 * s * d, py = y - 4 * s + Math.sin(a) * 12 * s * d; const r = R(6, 9) * s; ell(px, py, r, r, rad(px - r * 0.3, py - r * 0.4, 0, px, py, r, [[0, '#ffffff'], [1, '#d8d0c2']])); }
      ell(x + f * 24 * s, y - 8 * s, 7.5 * s, 9.5 * s, '#3b3236', f * 0.4);
      ell(x + f * 18 * s, y - 15 * s, 5 * s, 2.5 * s, '#3b3236', -f * 0.5);
      circ(x + f * 26 * s, y - 10 * s, 1.4 * s, '#ffffff');
      for (let i = 0; i < 5; i++) { const px = x + f * (20 + R(-4, 4)) * s, py = y - 16 * s + R(-2, 2) * s; circ(px, py, 3.5 * s, '#f4efe6'); }
    };
    sheep(574, 452, 0.62, false); sheep(612, 460, 0.55, true);

    // ---------- chickens ----------
    const hen = (x, y, s, body, flip) => {
      const f = flip ? -1 : 1;
      ell(x, y + 10 * s, 12 * s, 2.5 * s, 'rgba(25,50,10,0.3)');
      line(x - 2 * s, y + 4 * s, x - 3 * s, y + 10 * s, '#e5a020', 1.6 * s); line(x + 3 * s, y + 4 * s, x + 3 * s, y + 10 * s, '#e5a020', 1.6 * s);
      poly([[x - f * 8 * s, y - 2 * s], [x - f * 18 * s, y - 14 * s], [x - f * 14 * s, y - 2 * s]], body[1]);
      ell(x, y, 11 * s, 8 * s, rad(x - 3 * s, y - 4 * s, 0, x, y, 11 * s, [[0, body[0]], [1, body[1]]]));
      ell(x - f * 1 * s, y + 1 * s, 6 * s, 4 * s, body[1], f * 0.3);
      circ(x + f * 9 * s, y - 8 * s, 5 * s, body[0]);
      poly([[x + f * 7 * s, y - 12 * s], [x + f * 9 * s, y - 16 * s], [x + f * 11 * s, y - 13 * s], [x + f * 13 * s, y - 15 * s], [x + f * 13 * s, y - 11 * s]], '#d6332a');
      poly([[x + f * 13.5 * s, y - 9 * s], [x + f * 18 * s, y - 8 * s], [x + f * 13.5 * s, y - 6.5 * s]], '#f2b632');
      ell(x + f * 12.5 * s, y - 5 * s, 1.4 * s, 2 * s, '#d6332a');
      circ(x + f * 10.5 * s, y - 9 * s, 1 * s, '#1a1010');
    };
    hen(868, 452, 1.0, ['#e08a3c', '#a8521c'], false);
    hen(1166, 466, 0.95, ['#ffffff', '#d8d0c2'], true);
    hen(1214, 482, 0.8, ['#c9762e', '#7a3e14'], true);
    hen(1100, 492, 0.6, ['#f6cf3e', '#d9a520'], false);

    // ---------- grass blades ----------
    for (let i = 0; i < 17000; i++) {
      const y = 432 + Math.pow(rnd(), 0.75) * 292, x = R(-10, W + 10);
      if (y < meadowTop(x) + 1 || onPath(x, y)) continue;
      const s = (y - 432) / 290, len = 3 + s * 17 + R(0, 4);
      const lit = rnd();
      ctx.strokeStyle = lit > 0.85 ? pick(['#c6e67a', '#b5dc66']) : lit > 0.4 ? pick(['#7fbd3e', '#8cc84a', '#6fae35']) : pick(['#4f8f2a', '#3f7a22', '#5a9a2e']);
      ctx.lineWidth = 0.6 + s * 1.7;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-2, 2) * (1 + s * 2), y - len * 0.6, x + R(-5, 5) * (0.4 + s), y - len); ctx.stroke();
    }

    // ---------- flowers ----------
    for (let i = 0; i < 300; i++) {
      const y = 440 + Math.pow(rnd(), 0.6) * 278, x = R(0, W);
      if (onPath(x, y) || (x > 140 && x < 470 && y > 300 && y < 452)) continue;
      const s = 0.55 + ((y - 440) / 280) * 2.2, r = rnd();
      if (r < 0.4) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(x + Math.cos(a) * 2.6 * s, y + Math.sin(a) * 1.6 * s, 1.9 * s, 0.9 * s, '#ffffff', a); } circ(x, y, 1.3 * s, '#f6c22e'); }
      else if (r < 0.7) { circ(x, y, 1.6 * s, '#f6c933'); circ(x - 0.4 * s, y - 0.5 * s, 0.6 * s, '#fff3b0'); }
      else if (r < 0.85) { [[0, 0], [1.6, -1], [-1.4, -1.2]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1.1 * s, '#8f74d6')); }
      else { [[0, 0], [1.4, -1.2], [-1.2, -1]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1 * s, '#5aa0e0')); }
    }

    bale(772, 508, 28); bale(842, 524, 24);
    // ---------- foreground fences ----------
    const post = (x, y, w, h) => { ctx.fillStyle = lin(x, 0, x + w, 0, [[0, '#5a3519'], [0.45, '#94653b'], [1, '#4a2b14']]); ctx.fillRect(x, y, w, h); poly([[x, y], [x + w / 2, y - 8], [x + w, y]], '#7a4a26'); for (let k = 0; k < 4; k++) line(x + R(3, w - 3), y + R(5, 30), x + R(3, w - 3), y + R(40, h), 'rgba(40,20,8,0.4)', 1.2); };
    const rail = (x1, x2, y, h) => { ctx.fillStyle = lin(0, y, 0, y + h, [[0, '#b07c4a'], [0.5, '#8a5a32'], [1, '#5e3a1c']]); ctx.fillRect(x1, y, x2 - x1, h); for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(50,25,10,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let xx = x1; xx <= x2; xx += 8) { const v = y + 4 + k * (h - 6) / 2 + 1.5 * Math.sin(xx * 0.06 + k); if (xx === x1) ctx.moveTo(xx, v); else ctx.lineTo(xx, v); } ctx.stroke(); } };
    rail(1070, 1290, 636, 18); rail(1070, 1290, 684, 18); post(1112, 600, 22, 130); post(1226, 592, 24, 140);
    rail(-10, 210, 652, 16); rail(-10, 210, 694, 16); post(28, 616, 22, 120); post(176, 630, 20, 100);

    // ---------- trees ----------
    const foliage = (clusters, n, apples) => {
      const pal = ['#1f4716', '#2a5c1d', '#386f24', '#4a872c', '#5f9e35', '#7bb743', '#98cc52', '#b6de6a'];
      const dabs = [];
      clusters.forEach((c) => { for (let i = 0; i < n; i++) { const a = R(0, TAU), d = Math.sqrt(rnd()) * c[2]; const x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d * 0.88; const l = clamp(0.42 + 0.22 * ((x - c[0]) / c[2]) + 0.42 * ((c[1] - y) / c[2]) - 0.25 * (d / c[2]) * 0 + R(-0.16, 0.16), 0, 0.999); dabs.push([x, y, l]); } });
      dabs.sort((a, b) => a[2] - b[2]);
      dabs.forEach((d) => { const r = R(4, 10); ell(d[0], d[1], r, r * R(0.55, 0.85), pal[Math.floor(d[2] * pal.length)], R(0, 3)); });
      for (let i = 0; i < apples; i++) { const d = dabs[Math.floor(R(dabs.length * 0.35, dabs.length))]; ell(d[0], d[1], 5.5, 5.5, rad(d[0] - 2, d[1] - 2, 0, d[0], d[1], 6, [[0, '#f0584a'], [1, '#a8231b']])); circ(d[0] - 1.8, d[1] - 2, 1.4, 'rgba(255,255,255,0.8)'); }
    };
    poly([[40, 482], [56, 420], [54, 360], [60, 300], [46, 246], [60, 250], [78, 296], [108, 246], [120, 254], [88, 312], [86, 372], [92, 432], [104, 484]], lin(40, 0, 104, 0, [[0, '#4a2b14'], [0.45, '#8a5a32'], [1, '#4a2b14']]));
    for (let k = 0; k < 10; k++) line(R(54, 90), R(300, 360), R(54, 92), R(400, 480), 'rgba(35,18,6,0.45)', 1.4);
    ell(72, 484, 50, 8, 'rgba(25,50,10,0.35)');
    foliage([[70, 196, 110], [180, 226, 70], [-12, 250, 80], [128, 118, 80], [20, 96, 90], [196, 150, 52]], 430, 14);
    foliage([[1254, 18, 110], [1150, -22, 80], [1292, 138, 72]], 380, 5);
    for (let i = 0; i < 160; i++) { const corner = rnd() < 0.5; const x = corner ? R(0, 240) : R(1040, 1280), y = R(690, 724); const len = R(24, 60); ctx.strokeStyle = pick(['#3f7a22', '#5a9a2e', '#7fbd3e', '#2f6018']); ctx.lineWidth = R(1.6, 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-8, 8), y - len * 0.6, x + R(-18, 18), y - len); ctx.stroke(); }

    // ---------- light, vignette, grain ----------
    ctx.fillStyle = rad(1030, 96, 0, 1030, 96, 1150, [[0, 'rgba(255,236,170,0.22)'], [1, 'rgba(255,236,170,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rad(640, 380, 320, 640, 380, 900, [[0, 'rgba(20,35,10,0)'], [1, 'rgba(20,35,10,0.3)']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 12000; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(R(0, W), R(0, H), 1, 1); }
  
  };
  JP.paintSkadu = function (el) {
    const K = prep(el);

    const ctx = el.getContext('2d');
    const W = 1280, H = 720, TAU = Math.PI * 2;
    ctx.setTransform(K, 0, 0, K, 0, 0);
    let seed = 4242;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = (a, b) => a + (b - a) * rnd();
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ell = (x, y, rx, ry, c, rot) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0.1), Math.max(ry, 0.1), rot || 0, 0, TAU); ctx.fill(); };
    const circ = (x, y, r, c) => ell(x, y, r, r, c);
    const line = (x1, y1, x2, y2, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const lin = (x1, y1, x2, y2, stops) => { const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    const rad = (x1, y1, r1, x2, y2, r2, stops) => { const g = ctx.createRadialGradient(x1, y1, r1, x2, y2, r2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    ctx.lineCap = 'round';
    const cloud = (cx, cy, w, h) => {
      const puffs = [];
      for (let i = 0; i < 40; i++) { const u = R(-1, 1), top = 1 - u * u; puffs.push([cx + u * w / 2, cy + R(-h * 0.55 * top, h * 0.22), R(h * 0.26, h * 0.52) * (0.5 + 0.5 * top)]); }
      puffs.forEach((p) => ell(p[0], p[1] + p[2] * 0.4, p[2] * 1.05, p[2] * 0.75, 'rgba(160,186,214,0.28)'));
      puffs.forEach((p) => { ctx.fillStyle = rad(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, 0, p[0], p[1], p[2], [[0, 'rgba(255,255,255,1)'], [0.65, 'rgba(248,251,255,0.92)'], [1, 'rgba(232,240,250,0)']]); ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); });
    };
    const foliage = (clusters, n, apples) => {
      const pal = ['#1f4716', '#2a5c1d', '#386f24', '#4a872c', '#5f9e35', '#7bb743', '#98cc52', '#b6de6a'];
      const dabs = [];
      clusters.forEach((c) => { for (let i = 0; i < n; i++) { const a = R(0, TAU), d = Math.sqrt(rnd()) * c[2]; const x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d * 0.88; dabs.push([x, y, clamp(0.42 + 0.22 * ((x - c[0]) / c[2]) + 0.42 * ((c[1] - y) / c[2]) + R(-0.16, 0.16), 0, 0.999)]); } });
      dabs.sort((a, b) => a[2] - b[2]);
      dabs.forEach((d) => { const r = R(4, 10); ell(d[0], d[1], r, r * R(0.55, 0.85), pal[Math.floor(d[2] * pal.length)], R(0, 3)); });
      for (let i = 0; i < apples; i++) { const d = dabs[Math.floor(R(dabs.length * 0.35, dabs.length))]; ell(d[0], d[1], 5.5, 5.5, rad(d[0] - 2, d[1] - 2, 0, d[0], d[1], 6, [[0, '#f0584a'], [1, '#a8231b']])); circ(d[0] - 1.8, d[1] - 2, 1.4, 'rgba(255,255,255,0.8)'); }
    };
    const grass = (n, top, skip) => {
      for (let i = 0; i < n; i++) {
        const y = top + Math.pow(rnd(), 0.75) * (H + 4 - top), x = R(-10, W + 10);
        if (skip && skip(x, y)) continue;
        const s = (y - top) / (H - top), len = 3 + s * 17 + R(0, 4), lit = rnd();
        ctx.strokeStyle = lit > 0.85 ? pick(['#c6e67a', '#b5dc66']) : lit > 0.4 ? pick(['#7fbd3e', '#8cc84a', '#6fae35']) : pick(['#4f8f2a', '#3f7a22', '#5a9a2e']);
        ctx.lineWidth = 0.6 + s * 1.7;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-2, 2) * (1 + s * 2), y - len * 0.6, x + R(-5, 5) * (0.4 + s), y - len); ctx.stroke();
      }
    };
    const flowers = (n, top, skip) => {
      for (let i = 0; i < n; i++) {
        const y = top + Math.pow(rnd(), 0.6) * (H - top), x = R(0, W);
        if (skip && skip(x, y)) continue;
        const s = 0.55 + ((y - top) / (H - top)) * 2.2, r = rnd();
        if (r < 0.4) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(x + Math.cos(a) * 2.6 * s, y + Math.sin(a) * 1.6 * s, 1.9 * s, 0.9 * s, '#ffffff', a); } circ(x, y, 1.3 * s, '#f6c22e'); }
        else if (r < 0.7) { circ(x, y, 1.6 * s, '#f6c933'); circ(x - 0.4 * s, y - 0.5 * s, 0.6 * s, '#fff3b0'); }
        else if (r < 0.85) { [[0, 0], [1.6, -1], [-1.4, -1.2]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1.1 * s, '#8f74d6')); }
        else { [[0, 0], [1.4, -1.2], [-1.2, -1]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1 * s, '#5aa0e0')); }
      }
    };
    const finish = (sunX, sunY) => {
      ctx.fillStyle = rad(sunX, sunY, 0, sunX, sunY, 1150, [[0, 'rgba(255,236,170,0.2)'], [1, 'rgba(255,236,170,0)']]); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = rad(640, 380, 320, 640, 380, 900, [[0, 'rgba(20,35,10,0)'], [1, 'rgba(20,35,10,0.28)']]); ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 12000; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(R(0, W), R(0, H), 1, 1); }
    };
    const plankTex = (x, y, w, h, light, dark) => {
      ctx.fillStyle = lin(0, y, 0, y + h, [[0, light], [1, dark]]); ctx.fillRect(x, y, w, h);
      for (let k = 0; k < 5; k++) { ctx.strokeStyle = 'rgba(90,50,20,0.26)'; ctx.lineWidth = 1.2; ctx.beginPath(); const yy = y + 6 + k * (h - 12) / 4; for (let xx = x; xx <= x + w; xx += 8) { const v = yy + 2 * Math.sin(xx * 0.05 + k * 2 + y); if (xx === x) ctx.moveTo(xx, v); else ctx.lineTo(xx, v); } ctx.stroke(); }
      ell(x + R(40, w - 40), y + h / 2, 7, 3.5, 'rgba(90,50,20,0.45)');
      circ(x + 12, y + h / 2, 2.6, '#4a4a50'); circ(x + w - 12, y + h / 2, 2.6, '#4a4a50');
      line(x, y + h, x + w, y + h, 'rgba(60,30,10,0.6)', 2);
    };

    ctx.fillStyle = lin(0, 0, 0, 440, [[0, '#4fa6e2'], [0.45, '#94cdf0'], [0.82, '#e4eedb'], [1, '#f6ebc4']]); ctx.fillRect(0, 0, W, 460);
    ctx.fillStyle = rad(1090, 86, 0, 1090, 86, 420, [[0, 'rgba(255,249,220,0.98)'], [0.14, 'rgba(255,244,200,0.7)'], [1, 'rgba(255,240,190,0)']]); ctx.fillRect(0, 0, W, 500);
    circ(1090, 86, 30, '#fffbe8');
    cloud(620, 62, 260, 46); cloud(1150, 180, 180, 36); cloud(200, 60, 200, 40);
    const farY = (x) => 302 + 16 * Math.sin(x * 0.006 + 1) + 9 * Math.sin(x * 0.019 + 2);
    ctx.beginPath(); ctx.moveTo(0, 460); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, farY(x)); ctx.lineTo(W, 460); ctx.closePath();
    ctx.fillStyle = lin(0, 280, 0, 380, [[0, '#a9c997'], [1, '#93bb6c']]); ctx.fill();
    for (let x = 0; x < W; x += R(4, 11)) { if (rnd() < 0.3) continue; circ(x, farY(x) - R(1, 5), R(3, 7), pick(['#6f9a5c', '#7ca664', '#5f8c50'])); }
    const midY = (x) => 344 + 18 * Math.sin(x * 0.0042 + 4) + 7 * Math.sin(x * 0.014 + 1);
    ctx.beginPath(); ctx.moveTo(0, 470); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, midY(x)); ctx.lineTo(W, 470); ctx.closePath();
    ctx.fillStyle = lin(0, 320, 0, 420, [[0, '#9ac860'], [1, '#79ab44']]); ctx.fill();
    for (let i = 0; i < 2400; i++) { const x = R(0, W), y = midY(x) + R(0, 90); line(x, y, x + R(-1, 1), y - R(2, 4), pick(['#8dbd52', '#a6d164', '#77a842', '#b4d872']), 1); }
    const meadowTop = (x) => 428 + 7 * Math.sin(x * 0.004 + 2) + 3 * Math.sin(x * 0.03);
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, meadowTop(x)); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = lin(0, 420, 0, H, [[0, '#9fd052'], [0.45, '#6fae35'], [1, '#3b7420']]); ctx.fill();
    for (let i = 0; i < 26; i++) { const x = R(0, W), y = R(452, 700), rx = R(60, 200); ell(x, y, rx, rx * 0.22, rnd() < 0.55 ? 'rgba(226,244,140,0.17)' : 'rgba(25,60,15,0.12)'); }
    // kraal poles + rails
    for (let x = 110; x <= 1170; x += 62) { ctx.fillStyle = lin(x - 7, 0, x + 7, 0, [[0, '#6b4223'], [0.5, '#8a5a32'], [1, '#5a3519']]); ctx.fillRect(x - 7, 300, 14, 170); circ(x, 300, 7, '#9a6a40'); }
    [334, 380].forEach((y) => { ctx.fillStyle = lin(0, y - 7, 0, y + 7, [[0, '#a87446'], [1, '#6e4424']]); ctx.fillRect(100, y - 7, 1080, 14); });
    // board
    ctx.fillStyle = '#5a3519'; ctx.fillRect(300, 390, 24, 90); ctx.fillRect(956, 390, 24, 90);
    ctx.fillStyle = 'rgba(20,30,10,0.35)'; ctx.fillRect(250, 120, 800, 290);
    for (let k = 0; k < 4; k++) plankTex(240, 110 + k * 72.5, 800, 72.5, '#cf9a66', '#93603a');
    ctx.fillStyle = lin(0, 98, 0, 114, [[0, '#8a5a32'], [1, '#5a3519']]); ctx.fillRect(228, 98, 824, 16);
    ctx.strokeStyle = '#5a3519'; ctx.lineWidth = 6; ctx.strokeRect(240, 110, 800, 290);
    ell(640, 486, 420, 12, 'rgba(25,50,10,0.3)');
    grass(15000, 430, (x, y) => y < meadowTop(x) + 1);
    flowers(220, 440, null);
    poly([[30, 482], [46, 420], [44, 360], [50, 300], [36, 246], [50, 250], [68, 296], [98, 246], [110, 254], [78, 312], [76, 372], [82, 432], [94, 484]], lin(30, 0, 94, 0, [[0, '#4a2b14'], [0.45, '#8a5a32'], [1, '#4a2b14']]));
    foliage([[40, 170, 100], [130, 110, 70], [-20, 280, 80], [150, 222, 52]], 380, 10);
    foliage([[1250, 470, 64], [1186, 498, 42], [1280, 400, 50]], 240, 0);
    for (let i = 0; i < 120; i++) { const x = rnd() < 0.5 ? R(0, 260) : R(1020, 1280), y = R(694, 724), len = R(24, 56); ctx.strokeStyle = pick(['#3f7a22', '#5a9a2e', '#7fbd3e', '#2f6018']); ctx.lineWidth = R(1.6, 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-8, 8), y - len * 0.6, x + R(-18, 18), y - len); ctx.stroke(); }
    finish(1090, 86);
  
  };
  JP.paintModder = function (el) {
    const K = prep(el);
    const ctx = el.getContext('2d');
    const W = 1280, H = 720, TAU = Math.PI * 2;
    ctx.setTransform(K, 0, 0, K, 0, 0);
    let seed = 777;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = (a, b) => a + (b - a) * rnd();
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ell = (x, y, rx, ry, c, rot) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0.1), Math.max(ry, 0.1), rot || 0, 0, TAU); ctx.fill(); };
    const circ = (x, y, r, c) => ell(x, y, r, r, c);
    const line = (x1, y1, x2, y2, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const lin = (x1, y1, x2, y2, stops) => { const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    const rad = (x1, y1, r1, x2, y2, r2, stops) => { const g = ctx.createRadialGradient(x1, y1, r1, x2, y2, r2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    ctx.lineCap = 'round';
    const cloud = (cx, cy, w, h) => {
      const puffs = [];
      for (let i = 0; i < 40; i++) { const u = R(-1, 1), top = 1 - u * u; puffs.push([cx + u * w / 2, cy + R(-h * 0.55 * top, h * 0.22), R(h * 0.26, h * 0.52) * (0.5 + 0.5 * top)]); }
      puffs.forEach((p) => ell(p[0], p[1] + p[2] * 0.4, p[2] * 1.05, p[2] * 0.75, 'rgba(160,186,214,0.28)'));
      puffs.forEach((p) => { ctx.fillStyle = rad(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, 0, p[0], p[1], p[2], [[0, 'rgba(255,255,255,1)'], [0.65, 'rgba(248,251,255,0.92)'], [1, 'rgba(232,240,250,0)']]); ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); });
    };
    const foliage = (clusters, n, apples) => {
      const pal = ['#1f4716', '#2a5c1d', '#386f24', '#4a872c', '#5f9e35', '#7bb743', '#98cc52', '#b6de6a'];
      const dabs = [];
      clusters.forEach((c) => { for (let i = 0; i < n; i++) { const a = R(0, TAU), d = Math.sqrt(rnd()) * c[2]; const x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d * 0.88; dabs.push([x, y, clamp(0.42 + 0.22 * ((x - c[0]) / c[2]) + 0.42 * ((c[1] - y) / c[2]) + R(-0.16, 0.16), 0, 0.999)]); } });
      dabs.sort((a, b) => a[2] - b[2]);
      dabs.forEach((d) => { const r = R(4, 10); ell(d[0], d[1], r, r * R(0.55, 0.85), pal[Math.floor(d[2] * pal.length)], R(0, 3)); });
      for (let i = 0; i < apples; i++) { const d = dabs[Math.floor(R(dabs.length * 0.35, dabs.length))]; ell(d[0], d[1], 5.5, 5.5, rad(d[0] - 2, d[1] - 2, 0, d[0], d[1], 6, [[0, '#f0584a'], [1, '#a8231b']])); circ(d[0] - 1.8, d[1] - 2, 1.4, 'rgba(255,255,255,0.8)'); }
    };
    const grass = (n, top, skip) => {
      for (let i = 0; i < n; i++) {
        const y = top + Math.pow(rnd(), 0.75) * (H + 4 - top), x = R(-10, W + 10);
        if (skip && skip(x, y)) continue;
        const s = (y - top) / (H - top), len = 3 + s * 17 + R(0, 4), lit = rnd();
        ctx.strokeStyle = lit > 0.85 ? pick(['#c6e67a', '#b5dc66']) : lit > 0.4 ? pick(['#7fbd3e', '#8cc84a', '#6fae35']) : pick(['#4f8f2a', '#3f7a22', '#5a9a2e']);
        ctx.lineWidth = 0.6 + s * 1.7;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-2, 2) * (1 + s * 2), y - len * 0.6, x + R(-5, 5) * (0.4 + s), y - len); ctx.stroke();
      }
    };
    const flowers = (n, top, skip) => {
      for (let i = 0; i < n; i++) {
        const y = top + Math.pow(rnd(), 0.6) * (H - top), x = R(0, W);
        if (skip && skip(x, y)) continue;
        const s = 0.55 + ((y - top) / (H - top)) * 2.2, r = rnd();
        if (r < 0.4) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(x + Math.cos(a) * 2.6 * s, y + Math.sin(a) * 1.6 * s, 1.9 * s, 0.9 * s, '#ffffff', a); } circ(x, y, 1.3 * s, '#f6c22e'); }
        else if (r < 0.7) { circ(x, y, 1.6 * s, '#f6c933'); circ(x - 0.4 * s, y - 0.5 * s, 0.6 * s, '#fff3b0'); }
        else if (r < 0.85) { [[0, 0], [1.6, -1], [-1.4, -1.2]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1.1 * s, '#8f74d6')); }
        else { [[0, 0], [1.4, -1.2], [-1.2, -1]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1 * s, '#5aa0e0')); }
      }
    };
    const finish = (sunX, sunY) => {
      ctx.fillStyle = rad(sunX, sunY, 0, sunX, sunY, 1150, [[0, 'rgba(255,236,170,0.2)'], [1, 'rgba(255,236,170,0)']]); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = rad(640, 380, 320, 640, 380, 900, [[0, 'rgba(20,35,10,0)'], [1, 'rgba(20,35,10,0.28)']]); ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 12000; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(R(0, W), R(0, H), 1, 1); }
    };
    const plankTex = (x, y, w, h, light, dark) => {
      ctx.fillStyle = lin(0, y, 0, y + h, [[0, light], [1, dark]]); ctx.fillRect(x, y, w, h);
      for (let k = 0; k < 5; k++) { ctx.strokeStyle = 'rgba(90,50,20,0.26)'; ctx.lineWidth = 1.2; ctx.beginPath(); const yy = y + 6 + k * (h - 12) / 4; for (let xx = x; xx <= x + w; xx += 8) { const v = yy + 2 * Math.sin(xx * 0.05 + k * 2 + y); if (xx === x) ctx.moveTo(xx, v); else ctx.lineTo(xx, v); } ctx.stroke(); }
      ell(x + R(40, w - 40), y + h / 2, 7, 3.5, 'rgba(90,50,20,0.45)');
      circ(x + 12, y + h / 2, 2.6, '#4a4a50'); circ(x + w - 12, y + h / 2, 2.6, '#4a4a50');
      line(x, y + h, x + w, y + h, 'rgba(60,30,10,0.6)', 2);
    };

    ctx.fillStyle = lin(0, 0, 0, H, [[0, '#93ca50'], [1, '#5f9e30']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const x = R(0, W), y = R(0, H), rx = R(60, 200); ell(x, y, rx, rx * R(0.4, 0.8), rnd() < 0.55 ? 'rgba(226,244,140,0.16)' : 'rgba(25,60,15,0.12)', R(0, 3)); }
    for (let i = 0; i < 20000; i++) {
      const x = R(-5, W + 5), y = R(-5, H + 5), len = R(4, 10), a = -Math.PI / 2 + R(-0.6, 0.6), lit = rnd();
      ctx.strokeStyle = lit > 0.86 ? pick(['#c6e67a', '#b5dc66']) : lit > 0.4 ? pick(['#7fbd3e', '#8cc84a', '#6fae35']) : pick(['#4f8f2a', '#3f7a22', '#5a9a2e']);
      ctx.lineWidth = R(1, 1.8); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
    }
    for (let i = 0; i < 180; i++) { const x = R(0, W), y = R(0, H), s = R(1.1, 1.6); if (rnd() < 0.5) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(x + Math.cos(a) * 2.8 * s, y + Math.sin(a) * 2.8 * s, 2 * s, 1 * s, '#ffffff', a); } circ(x, y, 1.5 * s, '#f6c22e'); } else { circ(x, y, 1.8 * s, pick(['#f6c933', '#8f74d6', '#5aa0e0'])); } }
    for (let i = 0; i < 60; i++) { const x = R(0, W), y = R(0, H), r = R(2, 5); ell(x, y, r * 1.3, r, pick(['#9a958c', '#b5afa4', '#7d786f'])); ell(x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.3, 'rgba(255,255,255,0.35)'); }
    // pond
    ell(1150, 470, 112, 66, '#5a7a3a'); ell(1150, 468, 104, 60, lin(0, 410, 0, 530, [[0, '#9fd3ea'], [1, '#4f8fb0']]));
    ell(1120, 448, 40, 8, 'rgba(255,255,255,0.45)');
    for (let i = 0; i < 40; i++) { const a = R(0, TAU); const x = 1150 + Math.cos(a) * R(100, 116), y = 470 + Math.sin(a) * R(58, 70); line(x, y, x + R(-3, 3), y - R(12, 26), pick(['#3f7a22', '#5a9a2e', '#6b8a2e']), 2); }
    for (let i = 0; i < 6; i++) { const x = R(1080, 1220), y = R(440, 500); ell(x, y, 10, 6, '#4f9a3a'); }
    foliage([[60, 80, 72], [10, 230, 60], [1236, 70, 74], [1270, 300, 50], [1220, 650, 70], [140, 20, 50]], 300, 6);
    finish(1200, -40);
  };
  JP.paintKoor = function (el) {
    const K = prep(el);
    const ctx = el.getContext('2d');
    const W = 1280, H = 720, TAU = Math.PI * 2;
    ctx.setTransform(K, 0, 0, K, 0, 0);
    let seed = 9191;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = (a, b) => a + (b - a) * rnd();
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ell = (x, y, rx, ry, c, rot) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, 0.1), Math.max(ry, 0.1), rot || 0, 0, TAU); ctx.fill(); };
    const circ = (x, y, r, c) => ell(x, y, r, r, c);
    const line = (x1, y1, x2, y2, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const lin = (x1, y1, x2, y2, stops) => { const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    const rad = (x1, y1, r1, x2, y2, r2, stops) => { const g = ctx.createRadialGradient(x1, y1, r1, x2, y2, r2); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
    ctx.lineCap = 'round';
    const cloud = (cx, cy, w, h) => {
      const puffs = [];
      for (let i = 0; i < 40; i++) { const u = R(-1, 1), top = 1 - u * u; puffs.push([cx + u * w / 2, cy + R(-h * 0.55 * top, h * 0.22), R(h * 0.26, h * 0.52) * (0.5 + 0.5 * top)]); }
      puffs.forEach((p) => ell(p[0], p[1] + p[2] * 0.4, p[2] * 1.05, p[2] * 0.75, 'rgba(160,186,214,0.28)'));
      puffs.forEach((p) => { ctx.fillStyle = rad(p[0] - p[2] * 0.3, p[1] - p[2] * 0.4, 0, p[0], p[1], p[2], [[0, 'rgba(255,255,255,1)'], [0.65, 'rgba(248,251,255,0.92)'], [1, 'rgba(232,240,250,0)']]); ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); });
    };
    const foliage = (clusters, n, apples) => {
      const pal = ['#1f4716', '#2a5c1d', '#386f24', '#4a872c', '#5f9e35', '#7bb743', '#98cc52', '#b6de6a'];
      const dabs = [];
      clusters.forEach((c) => { for (let i = 0; i < n; i++) { const a = R(0, TAU), d = Math.sqrt(rnd()) * c[2]; const x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d * 0.88; dabs.push([x, y, clamp(0.42 + 0.22 * ((x - c[0]) / c[2]) + 0.42 * ((c[1] - y) / c[2]) + R(-0.16, 0.16), 0, 0.999)]); } });
      dabs.sort((a, b) => a[2] - b[2]);
      dabs.forEach((d) => { const r = R(4, 10); ell(d[0], d[1], r, r * R(0.55, 0.85), pal[Math.floor(d[2] * pal.length)], R(0, 3)); });
      for (let i = 0; i < apples; i++) { const d = dabs[Math.floor(R(dabs.length * 0.35, dabs.length))]; ell(d[0], d[1], 5.5, 5.5, rad(d[0] - 2, d[1] - 2, 0, d[0], d[1], 6, [[0, '#f0584a'], [1, '#a8231b']])); circ(d[0] - 1.8, d[1] - 2, 1.4, 'rgba(255,255,255,0.8)'); }
    };
    const grass = (n, top, skip) => {
      for (let i = 0; i < n; i++) {
        const y = top + Math.pow(rnd(), 0.75) * (H + 4 - top), x = R(-10, W + 10);
        if (skip && skip(x, y)) continue;
        const s = (y - top) / (H - top), len = 3 + s * 17 + R(0, 4), lit = rnd();
        ctx.strokeStyle = lit > 0.85 ? pick(['#c6e67a', '#b5dc66']) : lit > 0.4 ? pick(['#7fbd3e', '#8cc84a', '#6fae35']) : pick(['#4f8f2a', '#3f7a22', '#5a9a2e']);
        ctx.lineWidth = 0.6 + s * 1.7;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-2, 2) * (1 + s * 2), y - len * 0.6, x + R(-5, 5) * (0.4 + s), y - len); ctx.stroke();
      }
    };
    const flowers = (n, top, skip) => {
      for (let i = 0; i < n; i++) {
        const y = top + Math.pow(rnd(), 0.6) * (H - top), x = R(0, W);
        if (skip && skip(x, y)) continue;
        const s = 0.55 + ((y - top) / (H - top)) * 2.2, r = rnd();
        if (r < 0.4) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(x + Math.cos(a) * 2.6 * s, y + Math.sin(a) * 1.6 * s, 1.9 * s, 0.9 * s, '#ffffff', a); } circ(x, y, 1.3 * s, '#f6c22e'); }
        else if (r < 0.7) { circ(x, y, 1.6 * s, '#f6c933'); circ(x - 0.4 * s, y - 0.5 * s, 0.6 * s, '#fff3b0'); }
        else if (r < 0.85) { [[0, 0], [1.6, -1], [-1.4, -1.2]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1.1 * s, '#8f74d6')); }
        else { [[0, 0], [1.4, -1.2], [-1.2, -1]].forEach((o) => circ(x + o[0] * s, y + o[1] * s, 1 * s, '#5aa0e0')); }
      }
    };
    const finish = (sunX, sunY) => {
      ctx.fillStyle = rad(sunX, sunY, 0, sunX, sunY, 1150, [[0, 'rgba(255,236,170,0.2)'], [1, 'rgba(255,236,170,0)']]); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = rad(640, 380, 320, 640, 380, 900, [[0, 'rgba(20,35,10,0)'], [1, 'rgba(20,35,10,0.28)']]); ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 12000; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(R(0, W), R(0, H), 1, 1); }
    };
    const plankTex = (x, y, w, h, light, dark) => {
      ctx.fillStyle = lin(0, y, 0, y + h, [[0, light], [1, dark]]); ctx.fillRect(x, y, w, h);
      for (let k = 0; k < 5; k++) { ctx.strokeStyle = 'rgba(90,50,20,0.26)'; ctx.lineWidth = 1.2; ctx.beginPath(); const yy = y + 6 + k * (h - 12) / 4; for (let xx = x; xx <= x + w; xx += 8) { const v = yy + 2 * Math.sin(xx * 0.05 + k * 2 + y); if (xx === x) ctx.moveTo(xx, v); else ctx.lineTo(xx, v); } ctx.stroke(); }
      ell(x + R(40, w - 40), y + h / 2, 7, 3.5, 'rgba(90,50,20,0.45)');
      circ(x + 12, y + h / 2, 2.6, '#4a4a50'); circ(x + w - 12, y + h / 2, 2.6, '#4a4a50');
      line(x, y + h, x + w, y + h, 'rgba(60,30,10,0.6)', 2);
    };

    // back wall planks
    for (let x = 0; x < W; x += 44) {
      const base = pick([['#b98552', '#7f4f2b'], ['#b07a48', '#764826'], ['#c08c58', '#84542e'], ['#a8723f', '#6e4222']]);
      ctx.fillStyle = lin(0, 0, 0, 540, [[0, base[1]], [0.45, base[0]], [1, base[1]]]); ctx.fillRect(x, 0, 44, 540);
      for (let k = 0; k < 4; k++) { ctx.strokeStyle = 'rgba(70,38,16,0.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); const xx = x + 8 + k * 9; for (let y = 0; y <= 540; y += 10) { const v = xx + 1.6 * Math.sin(y * 0.04 + k * 2 + x); if (y === 0) ctx.moveTo(v, y); else ctx.lineTo(v, y); } ctx.stroke(); }
      if (rnd() < 0.5) ell(x + R(12, 32), R(120, 460), 3.5, 6, 'rgba(70,38,16,0.45)');
      line(x, 0, x, 540, 'rgba(40,20,8,0.65)', 2.4);
      circ(x + 22, 90, 2.2, '#4a4a50'); circ(x + 22, 300, 2.2, '#4a4a50');
    }
    // windows with sky
    const win = (x, y, w, h) => {
      ctx.fillStyle = lin(0, y, 0, y + h, [[0, '#7fc0ec'], [0.7, '#cfeaf2'], [1, '#e8eed4']]); ctx.fillRect(x, y, w, h);
      ctx.beginPath(); ctx.moveTo(x, y + h); for (let xx = x; xx <= x + w; xx += 6) ctx.lineTo(xx, y + h * 0.72 + 6 * Math.sin(xx * 0.05)); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fillStyle = '#8cbf55'; ctx.fill();
      ell(x + w * 0.35, y + h * 0.3, w * 0.18, h * 0.07, 'rgba(255,255,255,0.9)');
      ctx.strokeStyle = '#f5f0e6'; ctx.lineWidth = 8; ctx.strokeRect(x, y, w, h); line(x + w / 2, y, x + w / 2, y + h, '#f5f0e6', 6); line(x, y + h / 2, x + w, y + h / 2, '#f5f0e6', 6);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      poly([[x, y], [x + w, y], [x + w + 260, 720], [x + 40, 720]], lin(0, y, 0, 720, [[0, 'rgba(255,236,180,0.22)'], [1, 'rgba(255,236,180,0)']]));
      ctx.restore();
    };
    win(120, 120, 170, 150); win(990, 120, 170, 150);
    // beams
    ctx.fillStyle = lin(0, 34, 0, 72, [[0, '#6b4223'], [1, '#3e2410']]); ctx.fillRect(0, 34, W, 38);
    // pale met kort skuinsstutte, sodat die vensters tussen die pale vry bly
    [30, 380, 640, 900, 1250].forEach((px) => {
      ctx.fillStyle = lin(px - 14, 0, px + 14, 0, [[0, '#4a2a12'], [0.5, '#6b4223'], [1, '#3e2410']]); ctx.fillRect(px - 14, 72, 28, 452);
      for (let i = 0; i < 6; i++) line(px - 10 + i * 4, 76, px - 10 + i * 4 + R(-2, 2), 520, 'rgba(30,15,5,0.25)', 1);
      if (px > 60) poly([[px - 14, 150], [px - 14, 178], [px - 70, 72], [px - 42, 72]], '#5a3519');
      if (px < 1220) poly([[px + 14, 150], [px + 14, 178], [px + 70, 72], [px + 42, 72]], '#5a3519');
    });
    for (let i = 0; i < 260; i++) { const x = R(0, W); line(x, 70, x + R(-6, 6), 70 + R(6, 26), pick(['#e8c25f', '#d6a84a', '#f2d47e']), 1.4); }
    // lantern
    line(780, 72, 780, 108, '#3a3a40', 2); ctx.fillStyle = 'rgba(255,215,120,0.18)'; ctx.beginPath(); ctx.arc(780, 124, 60, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a3a40'; ctx.fillRect(768, 108, 24, 6); ctx.fillStyle = '#ffd77a'; ctx.fillRect(771, 114, 18, 22); ctx.fillStyle = '#3a3a40'; ctx.fillRect(768, 136, 24, 5);
    // floor straw
    ctx.fillStyle = lin(0, 520, 0, H, [[0, '#c99a48'], [1, '#a87a30']]); ctx.fillRect(0, 520, W, 200);
    for (let i = 0; i < 9000; i++) { const x = R(-10, W + 10), y = R(522, H + 4), a = R(-0.5, 0.5) + (rnd() < 0.5 ? 0 : Math.PI), l = R(6, 18) * (0.6 + (y - 520) / 300); line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.35, pick(['#f2d47e', '#e8c25f', '#d6a84a', '#b98a2e', '#fbe7a2']), R(0.8, 1.8)); }
    ctx.fillStyle = lin(0, 516, 0, 536, [[0, 'rgba(40,20,8,0.45)'], [1, 'rgba(40,20,8,0)']]); ctx.fillRect(0, 516, W, 20);
    // square hay bales stage
    const bale = (x, y, w, h) => {
      ell(x + w / 2, y + h + 4, w * 0.55, 8, 'rgba(40,20,8,0.4)');
      ctx.fillStyle = lin(0, y, 0, y + h, [[0, '#f0cc6a'], [1, '#c4923a']]); ctx.fillRect(x, y, w, h);
      for (let i = 0; i < w * 1.6; i++) { const xx = R(x, x + w), yy = R(y, y + h); line(xx, yy, xx + R(-8, 8), yy + R(-2, 2), pick(['#f8de8e', '#d9aa48', '#e8c25f', '#b98a2e']), 1.2); }
      line(x + w * 0.28, y, x + w * 0.28, y + h, '#8a5a22', 3); line(x + w * 0.72, y, x + w * 0.72, y + h, '#8a5a22', 3);
      ctx.fillStyle = 'rgba(255,240,190,0.25)'; ctx.fillRect(x, y, w, 6);
    };
    bale(150, 480, 250, 84); bale(400, 476, 250, 88); bale(650, 480, 250, 84); bale(900, 478, 250, 86);
    // bucket & pitchfork
    poly([[1186, 520], [1236, 520], [1228, 580], [1194, 580]], lin(1186, 0, 1236, 0, [[0, '#9aa0a8'], [1, '#6a7078']]));
    ell(1211, 520, 25, 6, '#5a6068');
    line(110, 260, 70, 580, '#8a5a32', 6); line(110, 260, 100, 222, '#9aa0a8', 3); line(110, 260, 112, 220, '#9aa0a8', 3); line(110, 260, 124, 224, '#9aa0a8', 3);
    ctx.fillStyle = rad(640, 360, 200, 640, 360, 900, [[0, 'rgba(20,10,4,0)'], [1, 'rgba(20,10,4,0.45)']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 12000; i++) { ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(R(0, W), R(0, H), 1, 1); }
  };
})();
