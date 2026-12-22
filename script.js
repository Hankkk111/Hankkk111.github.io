// The harbour. Sun, stars and colours are worked out for Auckland at the chosen minute.
{
  const LAT = -36.85, LON = 174.76, RAD = Math.PI / 180, MIN = 60000;
  const byId = (id) => document.getElementById(id);
  const hero = document.querySelector('.hero'), scene = document.querySelector('.scene'), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Astronomy ---- */
  const daysSince2000 = (ms) => ms / 864e5 - 10957.5;
  const siderealAngle = (ms) => 280.46062 + 360.98564737 * daysSince2000(ms) + LON;      // degrees
  const sunHeight = (ms) => {
    const d = daysSince2000(ms), g = (357.529 + 0.98560028 * d) * RAD;
    const lng = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, tilt = 23.439 * RAD;
    const dec = Math.asin(Math.sin(tilt) * Math.sin(lng)), ra = Math.atan2(Math.cos(tilt) * Math.sin(lng), Math.cos(lng));
    const hour = siderealAngle(ms) * RAD - ra;
    return Math.asin(Math.sin(LAT * RAD) * Math.sin(dec) + Math.cos(LAT * RAD) * Math.cos(dec) * Math.cos(hour)) / RAD;
  };

  /* ---- Colour ---- */
  const KEYS = ['s1', 's2', 's3', 'hill', 'b1', 'b2', 'b3', 'win', 'tw', 'ts', 'br', 'sea', 'gl', 'cloud', 'sail', 'hull', 'sun'];
  const palette = (list) => list.split(' ').map((hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]);
    const m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]);
    const s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  });
  const linear = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.min(1, Math.max(0, v)));
  };
  const css = (lab) => 'rgb(' + linear(lab).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).join(' ') + ')';
  const light = (lab) => { const [r, g, b] = linear(lab); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  //                       s1      s2      s3      hill    b1      b2      b3      win     tw      ts      br      sea     gl      cloud   sail    hull    sun
  const DAY =   palette('#58b9e2 #a4dcee #e4f5f1 #6fae98 #93c3d2 #5c9db6 #2f7391 #d9f1f6 #f6faf9 #c3d8de #4a7f95 #0d5c7d #2f86a6 #ffffff #ffffff #062436 #fff6d0');
  const DAWN =  palette('#f3a9a4 #fccfae #fff0d2 #b98a9c #dba3a4 #ab7490 #764f78 #ffe6b0 #fff4e8 #e2b5ac #8d6183 #573f6d #a66f8c #fff1e4 #fff6ee #35142e #fffbe6');
  const DUSK =  palette('#38316f #8f4579 #f58f5e #6b3e6f #7e4474 #573363 #35234f #ffd27a #f7c9a6 #b77a7c #2f1f48 #2b1f4f #a9517a #b75f83 #ffe9d6 #dfe6f5 #ffd98a');
  const NIGHT = palette('#060e28 #101f4c #26407e #15264f #213669 #182a56 #0e1b3d #ffd98a #dfe8ff #8b9fd2 #33498a #0a1637 #2b437f #182752 #b9c6e6 #dfe6f5 #ffd98a');

  const coloursAt = (height, rising) => {
    const edge = rising ? DAWN : DUSK;
    const blend = (a, b, p) => a.map((c, i) => mix(c, b[i], smooth(p)));
    if (height < -3) return blend(NIGHT, edge, (height + 13) / 10);
    return blend(edge, DAY, (height - 4) / 13);
  };

  /* ---- Stars: real positions for the Southern Cross and its neighbours, the rest scattered ---- */
  const POLE = { x: 1240, y: 153 }, SCALE = 10.6;                                         // celestial pole, 37 degrees up
  const real = [[12.443, -63.1, 3.3], [12.795, -59.7, 3.1], [12.519, -57.1, 2.9], [12.252, -58.7, 2.3], [12.356, -60.4, 1.7], [14.66, -60.8, 3.6], [14.064, -60.4, 3.1], [6.399, -52.7, 3.8], [1.629, -57.2, 3.2]];
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = real.map(([ra, dec, size]) => ({ ra: ra * 15, r: (90 + dec) * SCALE, size, glow: 1 }));
  for (let i = 0; i < 420; i++) stars.push({ ra: rand() * 360, r: 14 + Math.sqrt(rand()) * 1450, size: 0.7 + rand() ** 3 * 1.5, glow: 0.35 + rand() * 0.6 });

  const canvas = byId('stars'), pen = canvas.getContext('2d');
  let box = { x: 0, y: 0, k: 1, w: 0, h: 0 };
  const measure = () => {
    const h = hero.getBoundingClientRect(), s = scene.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    box = { x: s.left - h.left, y: s.top - h.top, k: s.width / 1600, w: h.width, h: h.height };
    canvas.width = box.w * dpr; canvas.height = box.h * dpr;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const drawStars = (ms, trail) => {
    pen.clearRect(0, 0, box.w, box.h);
    const px = box.x + POLE.x * box.k, py = box.y + POLE.y * box.k, turn = siderealAngle(ms);
    pen.lineCap = 'round'; pen.strokeStyle = pen.fillStyle = '#eef3ff';
    for (const s of stars) {
      const a = (turn - s.ra - 90) * RAD, r = s.r * box.k;
      const x = px + r * Math.cos(a), y = py + r * Math.sin(a);
      pen.globalAlpha = s.glow;
      if (Math.abs(trail) > 0.4) {
        pen.globalAlpha = s.glow * 0.75; pen.lineWidth = s.size * 0.9; pen.beginPath();
        pen.arc(px, py, r, a - trail * RAD, a, trail < 0); pen.stroke();
      }
      if (x > -5 && x < box.w + 5 && y > -5 && y < box.h) { pen.beginPath(); pen.arc(x, y, s.size, 0, 7); pen.fill(); }
    }
    pen.globalAlpha = 1;
  };

  /* ---- Put one moment on screen ---- */
  const sun = byId('sun'), sunref = byId('sunref'), windows = [0, 1, 2, 3, 4, 5].map((n) => scene.querySelectorAll('.w' + n));
  const drifters = [...scene.querySelectorAll('.cl, .yacht')].map((el, i) => {
    const d = el.dataset, f = +(d.f || 1), boat = el.classList.contains('yacht');
    return { el, x: +d.x, y: +d.y, sx: d.s * f, s: +d.s, speed: boat ? 1.5 * d.s * f + 0.25 * f : 1.1 + i * 0.35 };
  });
  const wetZone = [hero, document.querySelector('.facts'), byId('work'), byId('contact')];
  const INK = '#062436', inkLight = 0.0157;
  const label = byId('time'), slider = byId('day');
  const parts = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', hour: 'numeric', minute: '2-digit', hour12: true });
  const parts24 = new Intl.DateTimeFormat('en-GB', { timeZone: 'Pacific/Auckland', hour: '2-digit', minute: '2-digit', hour12: false });
  const minuteOf = (ms) => { const [h, m] = parts24.format(ms).split(':'); return h % 24 * 60 + +m; };

  let offset = 0, trail = 0, last = null, dark = 0;                                       // offset: minutes away from now
  const paint = () => {
    const ms = Date.now() + offset * MIN, height = sunHeight(ms), rising = sunHeight(ms + 5 * MIN) > height;
    const c = coloursAt(height, rising), get = (k) => c[KEYS.indexOf(k)];
    dark = 1 - smooth((height + 11) / 9);

    // words: dark or white, whichever reads better on the sky behind them
    const behind = [get('s1'), mix(get('s1'), get('s2'), 0.7)].map(light);
    const onInk = Math.min(...behind.map((l) => (l + 0.05) / (inkLight + 0.05))), onWhite = Math.min(...behind.map((l) => 1.05 / (l + 0.05)));
    const vars = KEYS.map((k, i) => [k, css(c[i])]);
    const useInk = onInk > onWhite, short = clamp((6 - Math.max(onInk, onWhite)) / 3.2);   // 0 when easy to read
    vars.push(['scrim', css(mix(get('s1'), useInk ? [1, 0, 0] : NIGHT[0], short))]);
    vars.push(['text', useInk ? INK : '#ffffff'], ['dark', dark.toFixed(3)], ['dim', (1 - 0.4 * dark).toFixed(3)]);
    for (const el of wetZone) for (const [k, v] of vars) if (el === hero || k === 'sea') el.style.setProperty('--' + k, v);

    // in midsummer it rises left of the city and sets behind the bridge
    const small = box.w < 641;
    const x = rising ? (small ? 800 : 560) - height * 12 : (small ? 1330 : 1510) + height * 12;
    sun.setAttribute('transform', `translate(${x.toFixed(1)} ${(540 - height * 14).toFixed(1)})`);
    sun.style.opacity = smooth((height + 9) / 8);
    sunref.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    sunref.style.display = height > -3 && height < 26 ? '' : 'none';
    sunref.style.opacity = 0.75 * smooth((height + 3) / 4) * (1 - smooth(height / 26));

    // lights come on a few buildings at a time, and some go off after midnight
    const minute = minuteOf(ms), late = minute > 30 && minute < 320;
    windows.forEach((set, n) => { const on = (7 - height) / 13 > (n + 0.5) / 6 && !(late && n % 2); for (const w of set) w.classList.toggle('on', on); });

    for (const d of drifters) {
      const at = ((d.x + offset * d.speed + 600) % 2800 + 2800) % 2800 - 600;
      d.el.setAttribute('transform', `translate(${at.toFixed(1)} ${d.y}) scale(${d.sx} ${d.s})`);
    }

    const turned = last === null ? 0 : (ms - last) / MIN * 0.25;                          // degrees since the last frame
    last = ms;
    trail += (Math.max(-75, Math.min(75, turned * 14)) - trail) * 0.18;
    if (dark > 0.01) drawStars(ms, trail);

    slider.value = minute;
    const clock = parts.format(ms);
    slider.setAttribute('aria-valuetext', clock);
    label.textContent = Math.abs(offset) < 1 ? `It’s ${clock} in Auckland, and so is this sky.` : `Auckland at ${clock}. Drag to move the sun.`;
    byId('now').hidden = Math.abs(offset) < 1 || !!run;
  };

  /* ---- Moving through time ---- */
  let run = 0;
  const travel = (from, to, length, ease, done) => {
    cancelAnimationFrame(run);
    let begin = null;
    const step = (t) => {
      begin ??= t;
      const p = Math.min(1, (t - begin) / length);
      offset = from + (to - from) * ease(p);
      run = p < 1 ? requestAnimationFrame(step) : 0;
      paint();
      if (!run) { done?.(); settle(); }
    };
    run = requestAnimationFrame(step);
  };
  const settle = () => { const fade = () => { if (run || Math.abs(trail) < 0.3) return; paint(); requestAnimationFrame(fade); }; requestAnimationFrame(fade); };
  const slowIn = (p) => p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, land = (p) => 1 - (1 - p) ** 3;

  const play = byId('play'), now = byId('now');
  const stop = () => { cancelAnimationFrame(run); run = 0; play.textContent = 'Play a whole day'; };
  play.addEventListener('click', () => {
    if (run) { stop(); paint(); settle(); return; }
    play.textContent = 'Pause';
    const from = offset;
    travel(from, 1440, 15000 * (1440 - from) / 1440 + 1500, slowIn, () => { offset = 0; last = null; stop(); paint(); });
  });
  now.addEventListener('click', () => calm.matches ? (offset = 0, paint()) : travel(offset, 0, 1800, slowIn, stop));
  slider.addEventListener('input', () => { stop(); offset = slider.value - minuteOf(Date.now()); paint(); settle(); });

  // the slider's track shows today's light, hour by hour
  const midnight = Date.now() - minuteOf(Date.now()) * MIN;
  slider.style.setProperty('--track', 'linear-gradient(90deg,' + Array.from({ length: 49 }, (_, i) => {
    const ms = midnight + i * 30 * MIN, h = sunHeight(ms);
    return css(coloursAt(h, sunHeight(ms + 5 * MIN) > h)[1]);
  }).join() + ')');

  document.querySelector('.clock').hidden = false;
  play.hidden = calm.matches;
  measure();
  addEventListener('resize', () => { measure(); paint(); });
  document.fonts?.ready.then(() => { measure(); paint(); });
  setInterval(() => { if (!run && offset === 0 && !document.hidden) paint(); }, 20000);

  // opening: the last fourteen hours, in under four seconds
  if (calm.matches || location.hash || scrollY > 80) paint();
  else { offset = -840; paint(); travel(-840, 0, 3800, land, stop); }

  // parallax while the hero scrolls away
  let queued = false;
  if (!calm.matches) addEventListener('scroll', () => {
    if (queued || scrollY > hero.offsetHeight * 1.2) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scene.style.setProperty('--p', clamp(scrollY / hero.offsetHeight).toFixed(3)); });
  }, { passive: true });
}

// Charts draw when they come into view.
{
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { threshold: 0.3 });
  document.querySelectorAll('[data-reveal]').forEach((el) => seen.observe(el));
}

// Booking demo: the same overlap rule the API uses.
{
  const existing = { start: 600, end: 660 };                   // 10:00 to 11:00, in minutes
  const LENGTH = 45, OPEN = 540, SPAN = 240;
  const box = document.getElementById('slots');
  const input = document.getElementById('start');
  const h24 = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const h12 = (m) => (Math.floor(m / 60) % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (m < 720 ? ' am' : ' pm');

  const check = () => {
    const start = +input.value, end = start + LENGTH;
    const a = existing.start < end, b = existing.end > start;
    box.classList.toggle('clash', a && b);
    document.getElementById('want').style.left = (start - OPEN) / SPAN * 100 + '%';
    document.getElementById('startOut').textContent = h12(start);
    input.setAttribute('aria-valuetext', h12(start));
    const [code, note] = document.getElementById('result').children;
    code.textContent = a && b ? '409 Conflict' : '201 Created';
    note.textContent = a && b
      ? 'The provider is already booked for part of that time.'
      : `Booked from ${h12(start)} to ${h12(end)}.`;
    document.getElementById('rule').textContent =
      `${h24(existing.start)} < ${h24(end)}  ${String(a).padEnd(5)}  existing.Start < end\n` +
      `${h24(existing.end)} > ${h24(start)}  ${String(b).padEnd(5)}  existing.End > start`;
  };
  input.addEventListener('input', check);
  check();
}

// Plain Post: four lines from letters, and what the app makes of each.
{
  const box = document.getElementById('reader'), lines = [...box.querySelectorAll('button')], [day, why] = box.querySelector('.result').children;
  for (const line of lines) line.addEventListener('click', () => {
    for (const other of lines) other.setAttribute('aria-pressed', other === line);
    day.textContent = line.dataset.day; why.textContent = line.dataset.why;
    box.classList.toggle('asks', 'ask' in line.dataset);
  });
}

// Copy the email address.
{
  const button = document.getElementById('copy');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('wanghaohankza@gmail.com');
      button.textContent = 'Copied';
      dispatchEvent(new Event('celebrate'));
    } catch {
      button.textContent = 'Select the address to copy it';
    }
    setTimeout(() => { button.textContent = 'Copy email'; }, 2500);
  });
}
