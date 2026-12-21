// Three heroes hide in the harbour: a pigeon in a cape, a storm-powered tower, and something very large behind the city.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, scene = document.querySelector('.scene');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (t, a, b) => clamp((t - a) / (b - a)), ease = (t) => t * t * (3 - 2 * t), spring = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const group = (html, before, parent = scene) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; parent.insertBefore(g, before || null); return g; };
  const button = (el, label, act) => { el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', label); el.classList.add('egg'); el.addEventListener('mousedown', (e) => e.preventDefault()); el.addEventListener('click', act); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } }); };
  const play = (length, step, done) => { const start = performance.now(); const frame = (now) => { const t = Math.min(length, (now - start) / 1000); step(t); if (t < length) requestAnimationFrame(frame); else if (done) done(); }; requestAnimationFrame(frame); };

  const found = (who) => dispatchEvent(new CustomEvent('secret', { detail: who }));

  // A comic burst with a word in it
  const burst = (x, y, word, size, tilt) => {
    let points = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 0.74 : 1 + (i % 3) * 0.09; points += `${(Math.cos(a) * r * size * 1.5).toFixed(1)},${(Math.sin(a) * r * size).toFixed(1)} `; }
    const g = group(`<g class="pow"><polygon points="${points}" transform="translate(5 6)" fill="#0a2433"/><polygon points="${points}" fill="#ffd257"/><polygon points="${points}" transform="scale(.8)" fill="#ffffff"/><text y="${(size * Math.min(0.78, 3.4 / word.length) * 0.35).toFixed(1)}" style="font-size:${(size * Math.min(0.78, 3.4 / word.length)).toFixed(1)}px">${word}</text></g>`);
    g.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt})`); g.style.pointerEvents = 'none'; setTimeout(() => g.remove(), 1500);
  };

  /* ---- 1. The kereru, New Zealand's big wood pigeon, off duty on the Sky Tower ---- */
  const HEAD = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#2c6e63"/><path d="M${x + 13} ${y - 5}l17 5-16 6z" fill="#e23b2e"/><path d="M${x + 23} ${y - 2}l7 2-6 3z" fill="#ffb03a"/><path d="M${x - 15} ${y - 8}C${x - 4} ${y - 13} ${x + 10} ${y - 12} ${x + 16} ${y - 6}l-1 8C${x + 6} ${y + 5} ${x - 6} ${y + 4} ${x - 16} ${y}z" fill="#0a2433"/><path d="M${x - 14} ${y - 5}l-16-6 4 7-7 4 18 1z" fill="#0a2433"/><circle cx="${x + 6}" cy="${y - 3}" r="4.6" fill="#fff"/><circle cx="${x + 7.4}" cy="${y - 3}" r="2.3" fill="#c4162f"/>`;
  const PERCHED = `<g class="cape"><path d="M4-76C-30-72-56-44-70-8c14-6 24-4 32 4 4-8 12-10 20-6C-14-34-6-54 6-66z" fill="#c4162f"/><path d="M4-76C-18-68-34-42-38-4c4-8 12-10 20-6C-14-34-6-54 6-66z" fill="#8d1024"/></g>
    <path d="M-16-18l-20 26 12 2L0-6z" fill="#1d4d46"/><path d="M-4-88C-28-80-36-50-32-26-28-6-6 0 8-2 32-6 36-34 28-54 22-70 14-80 6-88z" fill="#2c6e63"/><path d="M12-64C34-54 38-26 22-8 14 0 2 0-6-4 6-20 0-46 12-64z" fill="#f6f8f5"/><path d="M-26-60C-38-32-28-10-8-6 6-20 0-52-26-60z" fill="#4b8f80"/><path d="M-28-44c-4 18 2 32 18 37 6-8 6-16 4-22-10 2-18-5-22-15z" fill="#6a4a78"/>
    <path d="M4-3v9m-6 0h13M15-5v11m-6 0h13" stroke="#e23b2e" stroke-width="4" stroke-linecap="round" fill="none"/>${HEAD(8, -86)}<circle cx="8" cy="-66" r="5" fill="#ffd257"/>`;
  const FLYING = `<g class="far"><path d="M12-4C14-40 0-66-18-78-26-50-24-20-10 0z" fill="#1d4d46"/></g><path class="tailcape" d="M22-10C-14-24-60-16-104 0c20 0 30 6 34 14 14-6 26-4 36 2C-14 12 8 8 22 4z" fill="#c4162f"/><path d="M-28 0l-38-4 2 9 36 9z" fill="#1d4d46"/><path d="M-36 4C-24-20 20-24 44-12c10 10 2 26-16 30C4 24-26 20-36 4z" fill="#2c6e63"/><path d="M-18 14C2 4 26 4 42 4 36 16 24 21 8 22-2 22-12 19-18 14z" fill="#f6f8f5"/>${HEAD(44, -12)}<circle cx="28" cy="-4" r="5" fill="#ffd257"/>
    <g class="near"><path d="M14 0C10-38-14-66-40-76-42-46-36-16-12 6z" fill="#4b8f80"/><path d="M-40-76c-2 30 4 60 28 82l8-6C-20-20-32-44-40-76z" fill="#6a4a78"/></g>`;

  const tower = scene.querySelector('.p4'), SIZE = 0.44;
  const perch = group(`<circle r="62" cy="-40" fill="transparent"/><g class="bird">${PERCHED}</g>`, null, tower); perch.setAttribute('transform', `translate(1093 143) scale(${SIZE})`);
  const flier = group(`<g class="ribbon"><path stroke="#c4162f"/><path stroke="#ffd257"/><path stroke="#ffffff"/></g><g class="wings">${FLYING}</g>`); flier.style.display = 'none'; flier.setAttribute('pointer-events', 'none');
  const ROUTE = [[1093, 128], [1150, 60], [1270, 60], [1350, 140], [1270, 222], [1160, 170], [1130, 60], [1020, 20], [930, 90], [960, 200], [1050, 230], [1150, 190], [1180, 110], [1120, 92], [1093, 126]];
  const spot = (q) => { const f = clamp(q, 0, 0.9999) * (ROUTE.length - 1), i = f | 0, u = f - i, at = (k) => ROUTE[clamp(k, 0, ROUTE.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)); };
  let flying = false;
  const fly = () => {
    if (flying) return; found('bird'); burst(1190, 112, 'COO!', 46, -8); if (calm) return;
    flying = true; perch.style.visibility = 'hidden'; flier.style.display = ''; const wings = flier.querySelector('.wings'), near = flier.querySelector('.near'), far = flier.querySelector('.far'), ribbons = [...flier.querySelectorAll('.ribbon path')], LENGTH = 5.2;
    play(LENGTH + 0.5, (t) => {
      const q = ease(part(t, 0, LENGTH)) * 0.35 + part(t, 0, LENGTH) * 0.65, [x, y] = spot(q), [nx, ny] = spot(q + 0.006), turn = Math.atan2(ny - y, nx - x) * 180 / Math.PI, back = Math.abs(turn) > 90, flap = Math.sin(t * 17);
      wings.style.display = t > LENGTH ? 'none' : ''; if (t > LENGTH) perch.style.visibility = '';
      wings.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${SIZE * 1.15} ${(back ? -1 : 1) * SIZE * 1.15})`); near.setAttribute('transform', `scale(1 ${(0.25 + 0.75 * flap).toFixed(2)})`); far.setAttribute('transform', `scale(1 ${(0.2 + 0.7 * flap).toFixed(2)})`);
      const tail = 0.16, end = q, from = Math.max(0, q - tail + part(t, LENGTH, LENGTH + 0.5) * tail);
      ribbons.forEach((r, k) => { let d = ''; for (let i = 0; i <= 26; i++) { const s = from + (end - from) * i / 26, [px, py] = spot(s), [qx, qy] = spot(s + 0.004), n = Math.hypot(qx - px, qy - py) || 1, o = (k - 1) * 5.4 * (i / 26); d += `${i ? 'L' : 'M'}${(px - (qy - py) / n * o).toFixed(1)} ${(py + (qx - px) / n * o).toFixed(1)}`; } r.setAttribute('d', d); });
    }, () => { flying = false; flier.style.display = 'none'; perch.style.visibility = ''; });
  };
  button(perch, 'A pigeon in a cape, resting on the Sky Tower', fly);

  /* ---- 2. The tower takes a bolt of lightning and lights up the town ---- */
  const storm = group('<g class="gloom"><path d="M0 40h250a30 30 0 0 0-14-56 52 52 0 0 0-96-20 40 40 0 0 0-68 18A32 32 0 0 0 0 40z" fill="#26364f"/><path d="M0 40h250a30 30 0 0 0 22-24C190 30 80 34-20 14A30 30 0 0 0 0 40z" fill="#172338"/></g><path class="bolt wide"/><path class="bolt"/><g class="pulses"><ellipse/><ellipse/><ellipse/></g>', tower); storm.style.display = 'none'; storm.setAttribute('pointer-events', 'none');
  const flash = group('<rect x="-1400" y="-900" width="4800" height="1500" fill="#eaf6ff"/>', scene.querySelector('.p1')); flash.style.opacity = 0; flash.setAttribute('pointer-events', 'none');
  const jagged = (a, b, rough, seed) => { let pts = [a, b], s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - 0.5; for (let k = 0; k < 5; k++) { const next = [pts[0]]; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], o = r() * rough; next.push([(p[0] + q[0]) / 2 - dy * o, (p[1] + q[1]) / 2 + dx * o], q); } pts = next; } return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L'); };
  let striking = false;
  const strike = () => {
    if (striking) return; striking = true; found('tower'); const light = () => { scene.classList.add('charged'); burst(996, 116, 'KRAKOOM!', 58, 7); };
    if (calm) { light(); setTimeout(() => { scene.classList.remove('charged'); striking = false; }, 4000); return; }
    storm.style.display = ''; const gloom = storm.querySelector('.gloom'), bolts = [...storm.querySelectorAll('.bolt')], rings = [...storm.querySelectorAll('ellipse')]; let hit = false;
    play(6, (t) => {
      const come = ease(part(t, 0, 0.7)), leave = ease(part(t, 4.6, 6)); gloom.setAttribute('transform', `translate(${1500 - come * 290 + leave * 260} ${-6}) scale(.86)`); gloom.style.opacity = come * (1 - leave);
      if (t > 0.8 && !hit) { hit = true; light(); }
      const glow = Math.max(0, 1 - Math.abs(t - 0.86) / 0.12) + 0.7 * Math.max(0, 1 - Math.abs(t - 1.3) / 0.14); flash.style.opacity = 0.34 * glow;
      const seen = (t > 0.78 && t < 1.02) || (t > 1.22 && t < 1.5); bolts.forEach((b) => { b.style.opacity = seen ? 1 : 0; b.setAttribute('d', jagged([1290, 26], [1098, 43], 0.55, 11 + Math.floor(t * 14) * 7)); });
      rings.forEach((r, i) => { const k = part((t - 0.9 - i * 0.28) % 1.5, 0, 1.4), on = t > 0.9 + i * 0.28 && t < 4.4; r.setAttribute('cx', 1098); r.setAttribute('cy', 226); r.setAttribute('rx', 30 + k * 260); r.setAttribute('ry', 8 + k * 62); r.style.opacity = on ? 1 - k : 0; });
    }, () => { storm.style.display = 'none'; scene.classList.remove('charged'); striking = false; });
  };
  const rod = group('<rect x="1056" y="30" width="84" height="470" fill="transparent"/>', perch, tower); [...tower.querySelectorAll(':scope > path, :scope > rect')].forEach((el) => rod.append(el)); button(rod, 'The Sky Tower', strike);

  /* ---- 3. Something large has been standing behind the city the whole time ---- */
  const giant = group(`<g class="lift"><path d="M44-178C-30-190-128-120-190 20h150z" fill="#ffd257"/><path d="M44-178C-6-160-76-90-104 20h64z" fill="#d9a62b"/><path d="M-120 20C-132-88-92-186-10-196 62-202 114-150 120-80c3 32 2 70 0 100z" fill="#7a5236"/><path d="M-78-70l-14 26m40-60l-12 28m42-44l-10 28m44-32l-8 28m-74 30l-12 26m44-36l-10 28m46-32l-8 28m44-30l-6 28m36-34l-4 26m-96 32l-8 26m44-30l-6 26m42-28l-4 26m38-30l-2 26" stroke="#9a6d49" stroke-width="5" stroke-linecap="round"/>
    <g class="nod"><path d="M128-238c66 8 118 46 140 98-30-34-78-60-148-72z" fill="#eadbb9"/><path d="M128-226c60 8 112 40 140 86-30-34-78-60-148-72z" fill="#cbb78e"/><path d="M8-176C10-240 40-280 88-280c38 0 54 26 50 52-4 26-28 38-46 42-8 28-34 40-62 38z" fill="#7a5236"/><path d="M40-262c28-14 74-12 96 6l-2 22c-22 12-60 12-88 0z" fill="#0b4a66"/><path d="M42-260l-46-20 12 22-22 10 58 8z" fill="#0b4a66"/><circle cx="104" cy="-248" r="13" fill="#fff"/><circle class="pupil" cx="108" cy="-247" r="6" fill="#0a2433"/><path class="lid" d="M90-248a14 14 0 0 1 28 0z" fill="#0b4a66"/></g><circle cx="44" cy="-160" r="13" fill="#c4162f"/></g>`, scene.querySelector('.p2')); giant.setAttribute('transform', 'translate(796 582) scale(1.18)'); giant.style.display = 'none'; giant.setAttribute('pointer-events', 'none');
  const city = [...scene.querySelectorAll('.p2, .p3, .p5')]; let up = false;
  const rise = () => {
    if (up) return; up = true; found('kiwi'); giant.style.display = ''; const lift = giant.querySelector('.lift'), nod = giant.querySelector('.nod'), lid = giant.querySelector('.lid'), pupil = giant.querySelector('.pupil');
    if (calm) { burst(700, 330, 'STOMP!', 52, -6); setTimeout(() => { giant.style.display = 'none'; up = false; }, 4000); return; }
    let said = false;
    play(6.2, (t) => {
      const h = spring(part(t, 0.25, 1.25)) * (1 - ease(part(t, 5.1, 6.1))), shake = Math.max(0, 1 - Math.abs(t - 0.5) / 0.6) + Math.max(0, 1 - Math.abs(t - 5.7) / 0.5) * 0.6;
      if (t > 0.6 && !said) { said = true; burst(636, 262, 'STOMP!', 62, -6); }
      city.forEach((g, i) => { g.style.translate = shake > 0 ? `${(Math.sin(t * 55 + i) * 2.4 * shake).toFixed(1)}px ${(Math.cos(t * 47 + i) * 2.8 * shake).toFixed(1)}px` : ''; });
      lift.setAttribute('transform', `translate(0 ${((1 - h) * 310).toFixed(1)}) rotate(${(Math.sin(t * 2.1) * 1.4).toFixed(2)})`);
      const bow = ease(part(t, 3.1, 3.6)) * (1 - ease(part(t, 4.2, 4.7))), look = Math.sin(part(t, 1.4, 3) * Math.PI * 2) * -8; nod.setAttribute('transform', `rotate(${(look + bow * 16).toFixed(1)} 40 -170)`); pupil.setAttribute('cx', 107 + look * 0.45);
      const blink = [1.7, 2.6, 3.9].some((b) => Math.abs(t - b) < 0.09); lid.style.opacity = blink ? 1 : 0; lid.setAttribute('d', 'M90-248a14 14 0 0 1 28 0 14 14 0 0 1-28 0z');
    }, () => { giant.style.display = 'none'; up = false; city.forEach((g) => { g.style.translate = ''; }); });
  };
  city.forEach((g, i) => { g.classList.add('egg'); if (i === 2) button(g, 'The city', rise); else g.addEventListener('click', rise); });
}
