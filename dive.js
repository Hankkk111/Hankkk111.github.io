// The dive: one shoal of fish that breaks up and re-forms as a sign for each project.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dive = document.getElementById('work'), canvas = document.getElementById('shoal'), pen = canvas.getContext('2d');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---- Signs, drawn once at 240 x 240 and turned into places for fish ---- */
  const SIGNS = {
    dollar(c) { c.font = '900 262px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('$', 120, 208); },
    loop(c) {
      c.lineWidth = 27; c.beginPath(); c.arc(120, 122, 88, -0.35, 5.0); c.stroke();
      c.beginPath(); c.moveTo(118, 4); c.lineTo(182, 42); c.lineTo(120, 82); c.fill();
      c.beginPath(); c.moveTo(120, 168); c.bezierCurveTo(56, 126, 74, 82, 102, 86); c.bezierCurveTo(112, 88, 118, 96, 120, 103); c.bezierCurveTo(122, 96, 128, 88, 138, 86); c.bezierCurveTo(166, 82, 184, 126, 120, 168); c.fill();
    },
    umbrella(c, cut, back) {
      c.beginPath(); c.arc(120, 130, 100, Math.PI, 0); c.fill();
      cut(); for (const x of [45, 95, 145, 195]) { c.beginPath(); c.ellipse(x, 132, 24, 15, 0, 0, 7); c.fill(); }
      back(); c.lineWidth = 13; c.beginPath(); c.moveTo(120, 100); c.lineTo(120, 204); c.arc(101, 204, 19, 0, Math.PI); c.stroke();
      for (const [x, y] of [[14, 44], [52, 14], [104, 0], [160, 6], [208, 34], [232, 78], [6, 92]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 11, y + 21, x, y + 25); c.quadraticCurveTo(x - 11, y + 21, x, y); c.fill(); }
    },
    gift(c, cut, back) {
      c.beginPath(); c.roundRect(14, 82, 212, 44, 8); c.fill(); c.beginPath(); c.roundRect(28, 134, 184, 94, 8); c.fill();
      cut(); c.fillRect(106, 78, 28, 154);
      back(); c.lineWidth = 17; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(120, 78); c.bezierCurveTo(120 + k * 22, 6, 120 + k * 96, -4, 120 + k * 84, 42); c.bezierCurveTo(120 + k * 76, 70, 120 + k * 36, 74, 120, 78); c.stroke(); }
    },
    hi(c) { c.font = '900 158px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('HI!', 118, 176); },
    question(c) { c.font = '900 270px "Hanken Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('?', 120, 218); },
    envelope(c, cut) {
      c.beginPath(); c.roundRect(4, 42, 232, 158, 16); c.fill();
      cut(); c.lineWidth = 20; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 56); c.lineTo(120, 138); c.lineTo(226, 56); c.stroke();
    },
    calendar(c, cut, back) {
      c.beginPath(); c.roundRect(20, 38, 200, 186, 20); c.fill();
      cut(); c.fillRect(20, 84, 200, 9); c.lineWidth = 24; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(76, 158); c.lineTo(108, 190); c.lineTo(168, 126); c.stroke();
      for (const x of [70, 170]) { c.beginPath(); c.arc(x, 40, 17, 0, 7); c.fill(); }
      back(); for (const x of [70, 170]) { c.beginPath(); c.roundRect(x - 7, 12, 14, 48, 7); c.fill(); }
    },
    boxes(c, cut) {
      for (const [x, y] of [[8, 126], [126, 126], [67, 12]]) { c.globalCompositeOperation = 'source-over'; c.fillRect(x, y, 106, 104); cut(); c.fillRect(x + 46, y, 5, 36); c.fillRect(x + 57, y, 5, 36); c.fillRect(x + 46, y + 32, 16, 5); c.fillRect(x + 16, y + 78, 34, 8); }
    },
    bubbles(c, cut, back) {
      c.beginPath(); c.roundRect(4, 14, 172, 122, 26); c.fill(); c.beginPath(); c.moveTo(34, 130); c.lineTo(34, 172); c.lineTo(80, 130); c.fill();
      cut(); for (const [y, w] of [[48, 112], [74, 86], [100, 50]]) c.fillRect(32, y, w, 9);
      c.beginPath(); c.roundRect(88, 104, 156, 104, 26); c.fill();
      back(); c.beginPath(); c.roundRect(98, 114, 136, 84, 22); c.fill(); c.beginPath(); c.moveTo(208, 190); c.lineTo(210, 230); c.lineTo(168, 194); c.fill();
      cut(); for (const x of [136, 166, 196]) { c.beginPath(); c.arc(x, 156, 7, 0, 7); c.fill(); }
    },
  };
  const places = {};
  const placesFor = (name, count) => {
    if (places[name]) return places[name];
    const board = document.createElement('canvas'); board.width = board.height = 260;
    const c = board.getContext('2d', { willReadFrequently: true }); c.translate(10, 10); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = 'round';
    SIGNS[name](c, () => { c.globalCompositeOperation = 'destination-out'; }, () => { c.globalCompositeOperation = 'source-over'; });
    const data = c.getImageData(0, 0, 260, 260).data, open = [];
    for (let i = 0; i < 67600; i++) if (data[i * 4 + 3] > 140) open.push(i);
    for (let i = open.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [open[i], open[j]] = [open[j], open[i]]; }
    // widest spacing that still seats every fish
    let picked = [];
    for (let gap = Math.sqrt(open.length / count) * 1.05; picked.length < count && gap > 1; gap *= 0.93) {
      const grid = new Map(), cell = gap; picked = [];
      for (const i of open) {
        const x = i % 260, y = i / 260 | 0, gx = x / cell | 0, gy = y / cell | 0; let ok = true;
        for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) { const o = grid.get((gx + a) * 999 + gy + b); if (o && (o[0] - x) ** 2 + (o[1] - y) ** 2 < gap * gap) ok = false; }
        if (ok) { grid.set(gx * 999 + gy, [x, y]); picked.push([(x - 130) / 240, (y - 130) / 240]); if (picked.length === count) break; }
      }
    }
    while (picked.length < count) picked.push(picked[Math.random() * picked.length | 0]);
    return places[name] = picked;
  };

  /* ---- Scenes ---- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const scenes = [...dive.querySelectorAll('.project')].map((el) => ({ el, pin: el.querySelector('.pin'), body: el.querySelector('.body'), sign: el.dataset.shape, tint: hex(el.dataset.tint) }));
  const beasts = [...dive.querySelectorAll('.pass')].map((el) => ({ el, kind: el.dataset.beast, svg: [...el.querySelectorAll('.beast')] }));
  const rail = document.getElementById('rail'), dots = [...rail.querySelectorAll('a')], depth = document.getElementById('depth');

  /* ---- Fish ---- */
  let w = 0, h = 0, small = false, fish = [], bubbles = [], live = -1, reading = false, glow = 0.6, thin = 1, slow = 0, tint = [190, 232, 246];
  const TAU = Math.PI * 2, spread = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1), r = canvas.getBoundingClientRect();
    w = r.width; h = r.height; small = w < 961;
    canvas.width = w * dpr; canvas.height = h * dpr; pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 641 ? 560 : small ? 800 : 1350;
    if (fish.length === count) return;
    for (const k in places) delete places[k];
    fish = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, a: 0, group: i % 3, lag: Math.random() * 1.5,
      ox: spread(), oy: spread(), phase: Math.random() * TAU, pull: 0.010 + Math.random() * 0.016, len: 0.78 + Math.random() * 0.5, pale: Math.random() < 0.3, wait: Math.random() * 22,
    }));
  };
  const pointer = { x: -999, y: -999, on: 0 };
  if (!calm) addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = 1; }, { passive: true });
  if (!calm) addEventListener('pointerdown', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = 1; burst(e.clientX, e.clientY, 10); }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.on = 0; });

  const burst = (x, y, n) => { for (let i = 0; i < n && bubbles.length < 130; i++) bubbles.push({ x: x + spread() * 60, y: y + spread() * 30, r: 1.5 + Math.random() ** 2 * 9, v: 1 + Math.random() * 1.6, p: Math.random() * TAU }); };

  // through the portal: every fish starts at the way out and scatters
  addEventListener('arrive', (e) => {
    if (calm) return; const r = canvas.getBoundingClientRect(), x = e.detail.x - r.left, y = e.detail.y - r.top;
    for (const f of fish) { const a = Math.random() * TAU, v = 6 + Math.random() * 22; f.x = x + Math.cos(a) * 20; f.y = y + Math.sin(a) * 20; f.vx = Math.cos(a) * v; f.vy = Math.sin(a) * v; f.a = a; f.wait = 16 + Math.random() * 34; }
    burst(x, y, 40);
  });

  // double-click open water and the shoal spells a greeting there
  let word = null;
  addEventListener('bubbles', (e) => burst(e.detail.x, e.detail.y - canvas.getBoundingClientRect().top, 36));
  dive.addEventListener('dblclick', (e) => {
    if (calm || !e.target.matches('.dive, .start, .project, .head, .pin, .body, .side, .pass, .say, .media')) return;
    getSelection().removeAllRanges(); const wide = small ? w * 0.78 : Math.min(w * 0.4, 520), r = canvas.getBoundingClientRect(); fish.forEach((f) => { f.wait = Math.random() * 10; });
    word = { x: Math.min(w - wide * 0.52, Math.max(wide * 0.52, e.clientX - r.left)), y: Math.min(h - wide * 0.4, Math.max(wide * 0.45, e.clientY - r.top)), wide, until: performance.now() + 5200 }; dispatchEvent(new CustomEvent('secret', { detail: 'shoal' }));
  });

  const arrange = () => {                                      // everything that depends on scroll
    const box = dive.getBoundingClientRect(), inside = box.top < innerHeight * 0.5 && box.bottom > innerHeight * 0.45;
    rail.classList.toggle('on', inside);
    const down = clamp((innerHeight * 0.5 - box.top) / (box.height - innerHeight * 0.3));
    depth.textContent = Math.round(down * 200);
    let next = -1, here = 0;
    scenes.forEach((s, i) => {
      const p = s.pin.getBoundingClientRect();
      if (p.top < innerHeight * 0.74 && p.bottom > innerHeight * 0.4) next = i;
      if (s.el.getBoundingClientRect().top < innerHeight * 0.6) here = i;
      const b = s.body.querySelector('.media');
      if (!calm) for (const m of b.children) m.style.setProperty('--v', clamp((innerHeight * 1.02 - (b.getBoundingClientRect().top + m.offsetTop - b.offsetTop)) / (innerHeight * 0.62)).toFixed(3));
      s.el.classList.toggle('live', p.top < innerHeight * 0.7);
    });
    dots.forEach((d, i) => d.classList.toggle('here', i === here));
    if (next !== live) {
      if (next >= 0) { const [x, y] = centre(next); burst(x, y + 120, 34); fish.forEach((f) => { f.wait = Math.random() * 20; }); }
      live = next;
    }
    for (const b of beasts) {
      const r = b.el.getBoundingClientRect(), t = clamp((innerHeight - r.top) / (innerHeight + r.height));
      b.near = r.top < innerHeight && r.bottom > 0; b.stage = r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.3;
      if (!b.near) continue;
      const s = b.svg[0], bw = s.clientWidth || s.getBoundingClientRect().width;
      if (b.kind === 'jelly') b.svg.forEach((j, i) => { j.style.transform = `translate(-50%, ${((0.5 - t) * (300 + i * 110) - 160 + [40, -60, 90, -130, 170][i]).toFixed(1)}px)`; });
      else if (b.kind === 'orca') s.style.transform = `translate(${(-bw + t * (w + bw * 1.6)).toFixed(1)}px, ${(-50 + Math.sin(t * 6) * 8).toFixed(1)}%) rotate(${(Math.cos(t * 6) * -4).toFixed(2)}deg)`;
      else s.style.transform = `translate(${(w - t * (w + bw * 1.5)).toFixed(1)}px, ${(-50 + Math.sin(t * 7) * 14).toFixed(1)}%) rotate(${(-78 + Math.sin(t * 7) * 10).toFixed(1)}deg)`;
    }
    reading = live < 0 && !beasts.some((b) => b.stage);           // text on screen: the shoal keeps quiet
    return inside || (box.top < innerHeight && box.bottom > 0);
  };
  const centre = (i) => {
    const p = scenes[i].pin.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    const y = p.top - c.top;
    return small ? [w * 0.5, y + 70 + (h * 0.40) / 2, Math.min(w * 0.74, h * 0.36)] : [w * 0.71, y + 30 + h * 0.5, Math.min(w * 0.42, h * 0.72)];
  };

  let clock = 0;
  const swim = (step) => {
    clock += step;
    const T = clock * 0.0038, top = canvas.getBoundingClientRect().top;
    if (word && performance.now() > word.until) { word = null; fish.forEach((f) => { f.wait = Math.random() * 20; }); }
    const spots = word ? placesFor('hi', fish.length) : live >= 0 ? placesFor(scenes[live].sign, fish.length) : null, [cx, cy, wide] = word ? [word.x, word.y, word.wide] : live >= 0 ? centre(live) : [0, 0, 0];
    const danger = [];
    if (pointer.on && !word) danger.push([pointer.x, pointer.y - top, small ? 80 : 125]);
    for (const b of beasts) if (b.near && b.kind !== 'jelly') { const r = b.svg[0].getBoundingClientRect(); danger.push([r.left + r.width * (b.kind === 'orca' ? 0.72 : 0.4), r.top + r.height / 2 - top, r.width * (b.kind === 'orca' ? 0.42 : 0.6)]); }
    const goal = live >= 0 ? scenes[live].tint : [190, 232, 246];
    tint = tint.map((v, i) => v + (goal[i] - v) * 0.04 * step);

    for (let i = 0; i < fish.length; i++) {
      const f = fish[i]; let tx, ty, pull, drag;
      if (spots && f.wait <= 0) {
        const s = spots[i]; tx = cx + s[0] * wide + Math.sin(T * 9 + f.phase) * 1.8; ty = cy + s[1] * wide + Math.cos(T * 7 + f.phase) * 1.8; pull = f.pull; drag = 0.86;
      } else {
        f.wait -= step;
        const u = T * (0.8 + f.group * 0.13) - f.lag * 0.55 + f.group * 2.1, sp = small ? 0.12 : 0.1;
        tx = w * (0.5 + 0.54 * Math.sin(u) + f.ox * sp); ty = h * (0.52 + 0.34 * Math.sin(u * 1.7 + f.group) + f.oy * sp); pull = 0.004; drag = 0.93;
      }
      const dx = tx - f.x, dy = ty - f.y, far = Math.hypot(dx, dy), curl = clamp((far - 40) / 260) * 0.85 * (f.group === 1 ? -1 : 1);
      f.vx += (dx * Math.cos(curl) - dy * Math.sin(curl)) * pull * step; f.vy += (dx * Math.sin(curl) + dy * Math.cos(curl)) * pull * step;
      for (const [x, y, r] of danger) { const ex = f.x - x, ey = f.y - y, d = Math.hypot(ex, ey) || 1; if (d < r) { const push = (1 - d / r) * 3.4 * step; f.vx += ex / d * push; f.vy += ey / d * push; } }
      const k = drag ** step; f.vx *= k; f.vy *= k;
      const v = Math.hypot(f.vx, f.vy), cap = spots ? 24 : 7; if (v > cap) { f.vx *= cap / v; f.vy *= cap / v; }
      f.x += f.vx * step; f.y += f.vy * step;
      const aim = v > 0.7 ? Math.atan2(f.vy, f.vx) : Math.sin(T * 5 + f.phase) * 0.16;
      let turn = (aim - f.a) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU; f.a += turn * Math.min(1, 0.2 * step);
    }
  };
  const draw = () => {
    pen.clearRect(0, 0, w, h);
    const deep = clamp(depth.textContent / 200), top = canvas.getBoundingClientRect().top;
    if (pointer.on && deep > 0.2) {                             // a torch, stronger the deeper you go
      const y = pointer.y - top, r = small ? 170 : 320, g = pen.createRadialGradient(pointer.x, y, 0, pointer.x, y, r);
      g.addColorStop(0, `rgba(150,220,255,${0.26 * deep})`); g.addColorStop(1, 'rgba(150,220,255,0)'); pen.fillStyle = g; pen.fillRect(pointer.x - r, y - r, r * 2, r * 2);
    }
    glow += ((live >= 0 || word ? 0.95 : reading ? 0.12 : 0.7) - glow) * 0.06;
    const base = (small ? 8.4 : Math.max(10, w / 118)), wag = clock * 0.32;
    for (const pale of [false, true]) {
      pen.beginPath();
      for (let i = 0; i < fish.length; i += thin) {
        const f = fish[i];
        if (f.pale !== pale || f.x < -20 || f.x > w + 20 || f.y < -20 || f.y > h + 20) continue;
        const L = base * f.len, c = Math.cos(f.a), s = Math.sin(f.a), t = Math.sin(wag + f.phase) * L * 0.13;
        const at = (a, b) => [f.x + a * c - b * s, f.y + a * s + b * c];
        const n = at(L * 0.55, 0), u = at(0.1 * L, -0.34 * L), d = at(0.1 * L, 0.34 * L), j = at(-0.34 * L, t * 0.4), p = at(-0.62 * L, -0.2 * L + t), q = at(-0.62 * L, 0.2 * L + t);
        pen.moveTo(n[0], n[1]); pen.quadraticCurveTo(u[0], u[1], j[0], j[1]); pen.lineTo(p[0], p[1]); pen.lineTo(q[0], q[1]); pen.lineTo(j[0], j[1]); pen.quadraticCurveTo(d[0], d[1], n[0], n[1]);
      }
      const colour = pale ? [240, 250, 255] : tint; pen.fillStyle = `rgba(${colour.map(Math.round)},${glow})`; pen.fill();
    }
    pen.strokeStyle = `rgba(214,243,255,${reading ? 0.28 : 0.55})`; pen.lineWidth = 1.3;
    for (const b of bubbles) { pen.beginPath(); pen.arc(b.x + Math.sin(clock * 0.05 + b.p) * 6, b.y, b.r, 0, TAU); pen.stroke(); }
  };

  size();
  addEventListener('resize', () => { size(); arrange(); if (calm) still(); });
  const still = () => {                                        // no motion: the sign is simply there, and moves with the page
    arrange(); bubbles = [];
    if (live < 0) { pen.clearRect(0, 0, w, h); return; }
    const spots = placesFor(scenes[live].sign, fish.length), [cx, cy, wide] = centre(live);
    fish.forEach((f, i) => { f.x = cx + spots[i][0] * wide; f.y = cy + spots[i][1] * wide; f.a = 0; });
    tint = scenes[live].tint; glow = 0.95; draw();
  };
  if (calm) {
    document.fonts.ready.then(still); addEventListener('scroll', () => requestAnimationFrame(still), { passive: true });
  } else {
    let last = 0, running = false;
    const frame = (t) => {
      const step = Math.min(2.2, (t - last) / 16.7 || 1); last = t;
      slow = slow * 0.97 + (step > 1.7 ? 0.03 : 0); if (slow > 0.6 && thin < 3) { thin++; slow = 0; }   // fewer fish on slower machines
      const visible = arrange();
      if (visible) {
        if (Math.random() < 0.05 * step) burst(Math.random() * w, h + 20, 2);
        for (const b of bubbles) { b.y -= b.v * step * (0.7 + b.r * 0.1); }
        bubbles = bubbles.filter((b) => b.y > -20);
        swim(step); draw();
      }
      if (visible) requestAnimationFrame(frame); else running = false;
    };
    const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
    new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting && wake())).observe(dive);
    document.fonts.ready.then(() => { for (const s of scenes) setTimeout(() => placesFor(s.sign, fish.length), 60); });
    arrange();
  }
}

// Price toy: a floor from cost, then a place just under the middle of the market.
{
  const market = [389, 405, 419, 432, 449, 465], LOW = 280, HIGH = 480, at = (v) => (v - LOW) / (HIGH - LOW) * 100 + '%';
  const toy = document.getElementById('price-toy'), cost = document.getElementById('cost');
  const middle = (market[2] + market[3]) / 2;
  toy.querySelector('.market').innerHTML = market.map((v) => `<i style="left:${at(v)}"></i>`).join('');
  const work = () => {
    const c = +cost.value, floor = Math.ceil(c * 1.1), pick = Math.max(floor, 419), margin = Math.round((pick / c - 1) * 100), beaten = market.filter((v) => v < pick).length;
    document.getElementById('costOut').textContent = '$' + c;
    toy.querySelector('.floor').style.left = at(Math.min(floor, HIGH)); toy.querySelector('.pick').style.left = at(Math.min(pick, HIGH));
    toy.querySelector('.pick em').textContent = '$' + pick;
    const [head, why] = document.getElementById('advice').children;
    head.textContent = pick < 470 ? 'Suggest $' + pick : 'Flag it';
    why.textContent = pick >= 470 ? 'We can’t sell this at a sensible price. Look for a cheaper supplier.'
      : pick > middle ? `Cost pushes us above ${beaten} of ${market.length} shops. Worth checking the supplier.`
      : `Just under the middle of the market, ${margin}% above cost.`;
  };
  cost.addEventListener('input', work); work();
}

// Retention toy
{
  const out = document.querySelector('#keep-toy .out'), buttons = [...document.querySelectorAll('#keep-toy button')];
  buttons.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { buttons.forEach((o) => o.setAttribute('aria-pressed', o === b)); out.textContent = b.dataset.out; }); });
}

// Snake: a recording of the real program. Plays while it is on screen.
{
  const film = document.getElementById('snake'), button = document.getElementById('snake-toggle');
  let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => { button.textContent = film.paused ? 'Play' : 'Pause'; };
  const go = () => film.play().catch(() => {}).finally(label);
  button.addEventListener('click', () => { stopped = !film.paused; if (stopped) film.pause(); else go(); label(); });
  film.addEventListener('pause', label); film.addEventListener('play', label);
  new IntersectionObserver((l) => { if (l[0].isIntersecting && !stopped) go(); else film.pause(); }, { threshold: 0.4 }).observe(film);
}

// Tic-tac-toe: the same full search as the Python version.
{
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const box = document.getElementById('ttt'), say = box.querySelector('p');
  const cells = Array.from({ length: 9 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => turn(i)); return box.querySelector('.cells').appendChild(b); });
  let board = Array(9).fill('');
  const line = (b) => LINES.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]);
  const free = (b) => b.flatMap((v, i) => v ? [] : [i]);
  const score = (b, mine) => {
    const won = line(b); if (won) return b[won[0]] === 'O' ? 1 : -1;
    const open = free(b); if (!open.length) return 0;
    let best = mine ? -2 : 2;
    for (const i of open) { b[i] = mine ? 'O' : 'X'; const v = score(b, !mine); b[i] = ''; best = mine ? Math.max(best, v) : Math.min(best, v); }
    return best;
  };
  const reply = () => { let best = -2, move = -1; for (const i of free(board)) { board[i] = 'O'; const v = score(board, false); board[i] = ''; if (v > best) { best = v; move = i; } } return move; };
  const show = () => {
    const won = line(board), over = won || !free(board).length;
    cells.forEach((c, i) => { c.textContent = board[i]; c.className = (board[i] === 'O' ? 'o' : '') + (won?.includes(i) ? ' won' : ''); c.disabled = !!board[i] || !!over; c.setAttribute('aria-label', `Square ${i + 1}, ${board[i] || 'empty'}`); });
    say.textContent = won ? 'It wins. Go again?' : over ? 'A draw. That’s the best anyone gets.' : board.some(Boolean) ? 'Your move.' : 'You’re X. Try to beat it.';
    return over;
  };
  const turn = (i) => { if (board[i]) return; board[i] = 'X'; if (!show()) { board[reply()] = 'O'; show(); } };
  document.getElementById('ttt-again').addEventListener('click', () => { board = Array(9).fill(''); show(); cells[0].focus(); });
  show();
}

// Passage search: the five nearest dots to a moving question.
{
  const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('field'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 11; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return svg.appendChild(e); };
  const lines = Array.from({ length: 5 }, () => add('line', {})), hubs = [[120, 90], [250, 215], [390, 80], [520, 200], [680, 95], [700, 240]];
  const dots = Array.from({ length: 130 }, (_, i) => {
    const [x, y] = i % 5 ? hubs[i % 6] : [rand() * 800, rand() * 300], r = 78 * Math.sqrt(rand()), a = rand() * 6.283;
    const p = { x: Math.min(790, Math.max(10, x + r * Math.cos(a) * 1.25)), y: Math.min(290, Math.max(10, y + r * Math.sin(a))) };
    return { ...p, el: add('circle', { class: 'p', cx: p.x, cy: p.y, r: 5 }) };
  });
  const ring = add('circle', { class: 'q2', r: 17 }), ask = add('circle', { class: 'q', r: 9 });
  const move = (x, y) => {
    for (const c of [ring, ask]) { c.setAttribute('cx', x); c.setAttribute('cy', y); }
    const near = dots.map((d) => [(d.x - x) ** 2 + (d.y - y) ** 2, d]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((n) => n[1]);
    dots.forEach((d) => { const hit = near.includes(d); d.el.classList.toggle('hit', hit); d.el.setAttribute('r', hit ? 8.5 : 5); });
    near.forEach((d, i) => { lines[i].setAttribute('x1', x); lines[i].setAttribute('y1', y); lines[i].setAttribute('x2', d.x); lines[i].setAttribute('y2', d.y); });
  };
  let held = 0, seen = false;
  svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(); held = performance.now(); move((e.clientX - r.left) / r.width * 800, (e.clientY - r.top) / r.height * 300); });
  move(390, 130);
  if (!calm) {
    new IntersectionObserver((l) => { const was = seen; seen = l[0].isIntersecting; if (seen && !was) requestAnimationFrame(drift); }).observe(svg);
    const drift = (t) => { if (!seen) return; if (t - held > 2500) move(400 + 330 * Math.sin(t * 0.00042), 150 + 100 * Math.sin(t * 0.00071 + 1)); requestAnimationFrame(drift); };
  }
}

// Experience: the yacht sails down the route as you read.
{
  const route = document.getElementById('route');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let queued = false;
    const sail = () => { queued = false; const r = route.getBoundingClientRect(); route.style.setProperty('--sail', Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height)).toFixed(4)); };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(sail); } }, { passive: true });
    sail();
  }
}
