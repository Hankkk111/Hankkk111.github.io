// Small surprises all over the page, and the note that keeps count of them.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, find = (s) => document.querySelector(s);
  const LINES = {
    bird: 'The caped kererū.', tower: 'A storm-powered tower.', kiwi: 'That is a very big kiwi.', beast: 'Barrel roll.', jelly: 'The jellyfish play music. Try all five.', shoal: 'The fish say hi.',
    crab: 'There’s the missing semicolon.', boat: 'Pirates!', snake: 'A real Python.', letter: 'That “o” was a rugby ball.', wave: 'The crowd does the wave.', juggle: 'Keep it up. Don’t let it land.',
  };
  const TOTAL = Object.keys(LINES).length, met = new Set(), note = document.createElement('p'); let away = 0;
  note.className = 'secret'; note.setAttribute('role', 'status'); document.body.append(note);
  const found = (id) => {
    if (met.has(id)) return; met.add(id); const all = met.size === TOTAL; note.replaceChildren();
    const count = document.createElement('b'); count.textContent = `${met.size} of ${TOTAL}`; note.append(count, ' ' + (all ? 'You found every secret on this page. Tell me which one you liked best.' : LINES[id]));
    note.classList.add('on'); clearTimeout(away); away = setTimeout(() => note.classList.remove('on'), all ? 9000 : 4200); if (all && !calm) party();
  };
  addEventListener('secret', (e) => found(e.detail));

  const play = (length, step, done) => { const start = performance.now(); const frame = (now) => { const t = Math.min(length, (now - start) / 1000); step(t); if (t < length) requestAnimationFrame(frame); else if (done) done(); }; requestAnimationFrame(frame); };
  const once = (el, name, ms) => { if (el.classList.contains(name)) return false; el.classList.add(name); setTimeout(() => el.classList.remove(name), ms); return true; };
  const sheet = (parent) => { const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1), box = parent === document.body ? { width: innerWidth, height: innerHeight } : parent.getBoundingClientRect(); c.className = parent === document.body ? 'overlay fixed' : 'overlay'; c.width = box.width * dpr; c.height = box.height * dpr; parent.append(c); const pen = c.getContext('2d'); pen.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, pen, box.width, box.height]; };

  const party = () => {
    const [c, pen, w, h] = sheet(document.body), bits = Array.from({ length: w < 700 ? 130 : 260 }, (_, i) => ({ x: Math.random() * w, y: -20 - Math.random() * h * 0.9, v: 180 + Math.random() * 240, r: 5 + Math.random() * 7, a: Math.random() * 6, shade: ['#c4162f', '#ffd257', '#ffffff', '#58b9e2', '#43bf74'][i % 5] }));
    play(5, (t) => { pen.clearRect(0, 0, w, h); for (const b of bits) { const y = b.y + b.v * t; pen.save(); pen.translate(b.x + Math.sin(t * 3 + b.a) * 22, y); pen.rotate(b.a + t * 3); pen.fillStyle = b.shade; pen.scale(1, Math.cos(t * 7 + b.a)); pen.fillRect(-b.r, -b.r * 0.4, b.r * 2, b.r * 0.8); pen.restore(); } }, () => c.remove());
  };

  /* ---- In the water ---- */
  let sound = null; const NOTES = [392, 440, 523.25, 587.33, 659.25];
  const ring = (pitch) => {
    try {
      sound = sound || new AudioContext(); sound.resume(); const now = sound.currentTime, out = sound.createGain(); out.connect(sound.destination); out.gain.setValueAtTime(0, now); out.gain.linearRampToValueAtTime(0.11, now + 0.02); out.gain.exponentialRampToValueAtTime(0.0004, now + 1.7);
      for (const [k, level] of [[1, 1], [2.01, 0.28], [3.98, 0.1]]) { const o = sound.createOscillator(), g = sound.createGain(); o.frequency.value = pitch * k; g.gain.value = level; o.connect(g).connect(out); o.start(now); o.stop(now + 1.8); }
    } catch { /* no sound here, the light still works */ }
  };
  document.querySelectorAll('.ray, .orca').forEach((el) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'spin'); g.append(...el.childNodes); el.append(g); });
  document.querySelectorAll('.beast').forEach((el) => el.addEventListener('click', (e) => {
    if (el.classList.contains('jelly')) { const n = [...el.parentElement.children].indexOf(el); ring(NOTES[n % 5]); el.classList.remove('lit'); void el.getBoundingClientRect(); el.classList.add('lit'); setTimeout(() => el.classList.remove('lit'), 900); found('jelly'); }
    else if (once(el, 'roll', 1700)) found('beast');
    dispatchEvent(new CustomEvent('bubbles', { detail: { x: e.clientX, y: e.clientY } }));
  }));

  // A crab hides in the sand. It has been holding on to something.
  {
    const bed = find('.bed'), ground = bed.querySelector('.near'), NS = 'http://www.w3.org/2000/svg', crab = document.createElementNS(NS, 'g'); crab.setAttribute('class', 'crab');
    crab.innerHTML = `<circle r="44" cy="-14" fill="transparent"/><g class="body"><g class="hold"><text x="0" y="-88">;</text></g><path class="legs" d="M-20-8l-16 6-4 12M-16-4l-12 8-2 10M20-8l16 6 4 12M16-4l12 8 2 10"/><path class="arms" d="M-22-18C-36-28-34-46-18-54M22-18C36-28 34-46 18-54"/><path class="claw" d="M-26-50c-6-14 6-24 16-20-8 2-8 8-4 10-2 8-6 12-12 10zM26-50c6-14-6-24-16-20 8 2 8 8 4 10 2 8 6 12 12 10z"/><ellipse class="shell" cy="-14" rx="28" ry="17"/><path class="stalk" d="M-9-28v-10M9-28v-10"/><circle class="white" cx="-9" cy="-41" r="6.5"/><circle class="white" cx="9" cy="-41" r="6.5"/><circle class="dark" cx="-7.6" cy="-41" r="3"/><circle class="dark" cx="10.4" cy="-41" r="3"/><path class="smile" d="M-8-10q8 7 16 0"/></g>`;
    bed.insertBefore(crab, ground); const HOME = 762, long = ground.getTotalLength(), line = Array.from({ length: 240 }, (_, i) => ground.getPointAtLength(long * i / 240 * 0.5)).filter((p) => p.y < 240), level = (x) => line.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).y;
    const put = (x, y, tip = 0) => crab.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tip.toFixed(1)})`), hide = () => put(HOME, level(HOME) + 34); hide(); let out = false;
    crab.addEventListener('click', () => {
      if (out) return; out = true; found('crab'); crab.classList.add('caught'); if (calm) { put(HOME, level(HOME)); setTimeout(() => { crab.classList.remove('caught'); hide(); out = false; }, 3500); return; }
      const legs = crab.querySelector('.legs');
      play(6, (t) => {
        const jump = Math.min(1, t / 0.35), go = Math.max(0, t - 1.1), x = HOME + (go > 0 ? go ** 1.5 * 95 + Math.sin(go * 6) * 10 : 0), step = go > 0 ? Math.sin(t * 34) : 0;
        put(x, level(Math.min(1590, x)) + 34 * (1 - jump) - Math.sin(jump * Math.PI) * 26 + 3 - Math.abs(step) * 3, step * 4); legs.setAttribute('transform', `skewX(${(step * 16).toFixed(1)})`);
      }, () => { crab.classList.remove('caught'); hide(); crab.style.opacity = 0; setTimeout(() => { crab.style.opacity = ''; out = false; }, 1200); });
    });
  }

  /* ---- On the way through my experience ---- */
  { const boat = find('.boat svg'); boat.insertAdjacentHTML('beforeend', '<g class="skull"><circle cx="15" cy="-40" r="9.5"/><path d="M9-34h12v7H9z"/><path d="M3-24l24 10M27-24L3-14" /><g class="holes"><circle cx="11.6" cy="-40" r="2.6"/><circle cx="18.6" cy="-40" r="2.6"/><path d="M13-29v3M17-29v3"/></g></g>'); boat.addEventListener('click', () => { if (once(boat, 'pirate', 5200)) found('boat'); }); }

  // Python, in the table of tools
  {
    const cell = [...document.querySelectorAll('#tools tbody th')].find((th) => th.textContent.startsWith('Python')), name = document.createElement('span'); name.className = 'python'; name.textContent = 'Python'; cell.firstChild.textContent = cell.textContent.slice(6); cell.prepend(name); let busy = false;
    name.addEventListener('click', () => {
      if (busy) return; found('snake'); if (calm) return; busy = true; const table = find('#tools'), [c, pen, w] = sheet(table), box = table.getBoundingClientRect(), from = name.getBoundingClientRect(), y0 = from.bottom - box.top + 9, x0 = from.left - box.left, thick = w < 641 ? 7 : 9, LONG = w < 641 ? 150 : 250, end = w + LONG + 40;
      const wave = (x, t) => y0 + Math.sin(x * 0.045 - t * 5) * 7 * Math.min(1, Math.abs(x - x0) / 60);
      play(4.4, (t) => {
        const head = x0 + (end - x0) * (t / 4.4) ** 1.25, at = (d) => { const x = head - d; return [Math.max(x0, x), wave(Math.max(x0, x), t)]; }; pen.clearRect(0, 0, c.width, c.height); pen.lineCap = pen.lineJoin = 'round';
        const body = (width, shade, dash) => { pen.strokeStyle = shade; pen.setLineDash(dash || []); pen.beginPath(); for (let d = 0; d <= LONG; d += 5) { const p = at(d); pen[d ? 'lineTo' : 'moveTo'](p[0], p[1]); } pen.lineWidth = width; pen.stroke(); }; body(thick * 2, '#1f7a4a'); body(thick * 1.1, '#7fd08f', [2, thick * 2.6]); pen.setLineDash([]);
        const [hx, hy] = at(0), [bx, by] = at(6), a = Math.atan2(hy - by, hx - bx || 1); pen.save(); pen.translate(hx, hy); pen.rotate(a); if (Math.sin(t * 9) > 0.3) { pen.strokeStyle = '#c4162f'; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(thick, 0); pen.lineTo(thick * 2.6, 0); pen.lineTo(thick * 3.2, -4); pen.moveTo(thick * 2.6, 0); pen.lineTo(thick * 3.2, 4); pen.stroke(); }
        pen.fillStyle = '#1f7a4a'; pen.beginPath(); pen.ellipse(3, 0, thick * 1.75, thick * 1.35, 0, 0, 7); pen.fill(); for (const s of [-1, 1]) { pen.fillStyle = '#fff'; pen.beginPath(); pen.arc(thick * 0.75, s * thick * 0.72, thick * 0.42, 0, 7); pen.fill(); pen.fillStyle = '#0a2433'; pen.beginPath(); pen.arc(thick * 0.92, s * thick * 0.72, thick * 0.2, 0, 7); pen.fill(); } pen.restore();
      }, () => { c.remove(); busy = false; });
    });
  }

  /* ---- About me: one of these letters is not a letter ---- */
  {
    const o = find('.about .o'), section = find('.about');
    o.addEventListener('click', () => {
      if (o.classList.contains('gone')) return; found('letter'); if (calm) return; o.classList.add('gone');
      const [c, pen, w, h] = sheet(section), box = section.getBoundingClientRect(), r0 = o.getBoundingClientRect(), r = r0.width * 0.62; let x = r0.left - box.left + r0.width / 2, y = r0.top - box.top + r0.height * 0.56, vx = 2.1, vy = -9, a = -0.5, spin = 0.9, last = performance.now(); const ground = Math.min(h, innerHeight - box.top - 6);
      const frame = (now) => { const f = Math.min(3, (now - last) / 16.7); last = now; vy += 0.46 * f; x += vx * f; y += vy * f; a += vx * 0.03 * f; spin += 0.04 * f; const floor = ground - r * 0.62; if (y > floor) { y = floor; vy *= -0.62; vx += 1.1; if (Math.abs(vy) < 2) vy = 0; } pen.clearRect(0, 0, w, h); pen.fillStyle = 'rgb(90 5 18 / .35)'; pen.beginPath(); pen.ellipse(x, ground - 5, r * 0.9, r * 0.13, 0, 0, 7); pen.fill(); drawBall(pen, x, y, r, a, spin); if (x < w + r * 2) requestAnimationFrame(frame); else { c.remove(); setTimeout(() => o.classList.remove('gone'), 500); } };
      requestAnimationFrame(frame);
    });
  }

  // For anyone who looks under the bonnet
  console.log('%cKia ora, fellow developer.', 'font: 800 22px sans-serif; color: #c4162f', '\nNo framework in here, just HTML, CSS, SVG, two canvases and a shader. The code is at https://github.com/Hankkk111\nThere are ' + TOTAL + ' secrets on the page. Clicking on things is encouraged.');
}
