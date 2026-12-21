// Pick a project and a whirlpool opens under the pointer. A spearfisher goes first, and the shoal bursts out with you on the far side.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t), into = (t) => t * t * t, out = (t) => 1 - (1 - t) ** 3;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---- The water: one shader draws the mouth, the tunnel and the way out ---- */
  const WATER = `
    precision highp float;
    uniform vec2 size, eye; uniform float t, mouth, gate, rush; uniform vec3 tint;
    float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x) {
      vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    float ridge(float n) { return 1.0 - abs(2.0 * n - 1.0); }
    void main() {
      vec2 p = (gl_FragCoord.xy - eye) / min(size.x, size.y); float d = length(p) + 0.0001, a = atan(p.y, p.x);
      float lap = noise(vec3(cos(a) * 1.7, sin(a) * 1.7, t * 1.6)) - 0.5, fine = noise(vec3(cos(a - t * 2.0) * 5.0, sin(a - t * 2.0) * 5.0, t)) - 0.5;
      float rim = mouth * (1.0 + 0.16 * lap + 0.07 * fine), way = gate * (1.0 + 0.2 * lap + 0.08 * fine);
      float inside = smoothstep(rim + 0.004, rim - 0.004, d) * step(0.001, mouth), open = smoothstep(way - 0.004, way + 0.004, d);
      // walls of the tunnel: angle twists with distance
      float far = 0.2 / d, turn = a + far * 0.7 + t * 1.5; vec2 ring = vec2(cos(turn), sin(turn));
      float body = noise(vec3(ring * 1.9, far * 1.3 + rush)) * 0.6 + noise(vec3(ring * 4.0, far * 2.6 + rush * 1.7)) * 0.4;
      float thread = pow(ridge(noise(vec3(ring * 5.5, far * 0.55 + rush * 0.8))), 7.0) + 0.7 * pow(ridge(noise(vec3(ring * 11.0, far * 0.4 + rush * 1.3))), 10.0);
      vec3 cold = mix(vec3(0.008, 0.055, 0.12), vec3(0.03, 0.36, 0.5), body), c = cold + thread * mix(vec3(0.62, 0.95, 1.0), tint, 0.72) * 0.85;
      c *= 0.35 + 0.9 * smoothstep(0.0, 0.42, d); c += mix(vec3(0.85, 0.98, 1.0), tint, 0.45) * exp(-d * 8.5) * 0.95 + vec3(1.0) * exp(-d * 24.0);
      // foam where the water meets the page
      float foam = noise(vec3(ring * 9.0, d * 16.0 - t * 5.0));
      vec3 shine = mix(vec3(0.8, 0.97, 1.0), tint, 0.62);
      float lip = exp(-abs(d - rim) * 34.0) * (0.75 + 0.7 * foam) * smoothstep(0.0, 0.05, mouth), lip2 = exp(-abs(d - way) * 26.0) * (0.75 + 0.7 * foam) * smoothstep(0.0, 0.04, gate);
      c += shine * (lip + lip2 * 1.2);
      float arms = pow(noise(vec3(cos(a + log(d) * 4.0 + t * 3.0) * 3.0, sin(a + log(d) * 4.0 + t * 3.0) * 3.0, 3.0)), 3.0) * exp(-max(0.0, d - rim) * 9.0) * smoothstep(0.0, 0.1, mouth);
      float alpha = inside * open, spill = clamp((lip + arms * 1.1) * (1.0 - inside) + lip2 * (1.0 - open), 0.0, 1.0);
      gl_FragColor = vec4(c * alpha + shine * spill * (1.0 - alpha), alpha + spill * (1.0 - alpha));
    }`;

  let box, water, gl, set = {}, top, pen, title, scale = 1, busy = false;
  const build = () => {
    box = document.createElement('div'); box.className = 'portal'; box.setAttribute('aria-hidden', 'true'); box.hidden = true;
    water = document.createElement('canvas'); top = document.createElement('canvas'); title = document.createElement('b'); box.append(water, title, top); document.body.append(box); pen = top.getContext('2d');
    gl = water.getContext('webgl', { premultipliedAlpha: true, antialias: false }); if (!gl) return false;
    const make = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; }, program = gl.createProgram();
    gl.attachShader(program, make(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }')); gl.attachShader(program, make(gl.FRAGMENT_SHADER, WATER)); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    for (const k of ['size', 'eye', 't', 'mouth', 'gate', 'rush', 'tint']) set[k] = gl.getUniformLocation(program, k);
    return true;
  };

  /* ---- The spearfisher, side on and pointing right. L is the length of the body; kick runs the fins. ---- */
  const swimmer = (c, x, y, L, angle, kick, fade = 1) => {
    const flip = Math.cos(angle) < 0 ? -1 : 1, wave = (lag) => Math.sin(kick - lag);
    c.save(); c.globalAlpha = fade; c.translate(x, y); c.rotate(angle); c.scale(L, L * flip); c.lineCap = c.lineJoin = 'round';
    const line = (points, width, shade) => { c.strokeStyle = shade; c.lineWidth = width; c.beginPath(); points.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); };
    const bone = (a, b, ra, rb, shade) => { const g = Math.atan2(b[1] - a[1], b[0] - a[0]); c.fillStyle = shade; c.beginPath(); c.arc(a[0], a[1], ra, g + Math.PI / 2, g - Math.PI / 2); c.arc(b[0], b[1], rb, g - Math.PI / 2, g + Math.PI / 2); c.closePath(); c.fill(); };
    const chest = [0, wave(0) * 0.012], hip = [-0.25, wave(0.9) * 0.03];
    const limb = (shift, suit, fin) => {
      const knee = [hip[0] - 0.2, hip[1] + 0.02 + wave(1.9 + shift) * 0.055], heel = [knee[0] - 0.2, knee[1] + wave(2.8 + shift) * 0.085], tip = [heel[0] - 0.33, heel[1] + wave(3.9 + shift) * 0.17];
      bone(hip, knee, 0.066, 0.045, suit); bone(knee, heel, 0.045, 0.027, suit);
      const nx = -(tip[1] - heel[1]), ny = tip[0] - heel[0], n = Math.hypot(nx, ny), mid = [(heel[0] + tip[0]) / 2, heel[1] + wave(3.2 + shift) * 0.075]; c.fillStyle = fin;
      c.beginPath(); c.moveTo(heel[0] + 0.03, heel[1] - 0.026); c.quadraticCurveTo(mid[0], mid[1] - 0.034, tip[0] + nx / n * 0.045, tip[1] + ny / n * 0.045); c.lineTo(tip[0] + 0.035, tip[1]); c.lineTo(tip[0] - nx / n * 0.045, tip[1] - ny / n * 0.045); c.quadraticCurveTo(mid[0], mid[1] + 0.034, heel[0] + 0.03, heel[1] + 0.026); c.closePath(); c.fill();
    };
    // far leg, far arm, spear, body, near leg, near arm
    limb(0.7, '#8d1024', '#c79a2c');
    const hand = [0.34, 0.07], back = [-0.02, 0.135];
    bone([0.03, chest[1] - 0.01], [0.19, 0.0], 0.04, 0.033, '#8d1024'); bone([0.19, 0.0], [hand[0] + 0.05, hand[1] - 0.012], 0.032, 0.024, '#8d1024'); bone([hand[0] + 0.05, hand[1] - 0.012], [hand[0] + 0.07, hand[1]], 0.027, 0.024, '#0a2433');
    line([[-0.3, 0.158], [0.8, 0.052]], 0.016, '#e8eef2'); line([[-0.3, 0.158], [-0.1, 0.139]], 0.022, '#0a2433'); line([[-0.3, 0.158], [-0.36, 0.12], [-0.1, 0.128]], 0.008, '#ffd257');
    line([[0.78, 0.054], [0.83, 0.049]], 0.036, '#0a2433'); for (const k of [-1, 0, 1]) { line([[0.83, 0.049], [0.87, 0.045 + k * 0.034], [1.0, 0.033 + k * 0.042]], 0.011, '#f4fbff'); line([[1.0, 0.033 + k * 0.042], [0.965, 0.052 + k * 0.042]], 0.009, '#f4fbff'); }
    bone(chest, hip, 0.095, 0.068, '#c4162f'); bone([chest[0] - 0.01, chest[1] - 0.035], [hip[0] + 0.02, hip[1] - 0.024], 0.045, 0.03, '#e63a50'); line([[0.045, chest[1] + 0.055], [hip[0], hip[1] + 0.03]], 0.02, '#ffffff'); line([[hip[0] + 0.05, hip[1] - 0.066], [hip[0] + 0.045, hip[1] + 0.066]], 0.032, '#0a2433'); line([[hip[0] + 0.049, hip[1] + 0.012], [hip[0] + 0.048, hip[1] + 0.034]], 0.034, '#ffd257');
    limb(0, '#c4162f', '#ffd257');
    c.save(); c.translate(0.15, chest[1] - 0.045); c.rotate(-0.12); c.fillStyle = '#0a2433'; c.beginPath(); c.ellipse(-0.005, 0, 0.075, 0.068, 0, 0, 7); c.fill(); bone([-0.09, 0.03], [-0.03, 0.02], 0.05, 0.05, '#0a2433');
    c.fillStyle = '#d79a72'; c.beginPath(); c.ellipse(0.032, 0.016, 0.043, 0.047, 0, 0, 7); c.fill(); line([[-0.07, -0.012], [0.03, -0.014]], 0.014, '#ffd257'); c.fillStyle = '#ffd257'; c.beginPath(); c.roundRect(0.022, -0.045, 0.062, 0.06, 0.02); c.fill(); c.fillStyle = '#a9ecff'; c.beginPath(); c.roundRect(0.034, -0.035, 0.046, 0.04, 0.013); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(0.04, -0.031, 0.012, 0.03, 0.006); c.fill();
    line([[0.06, 0.036], [0.03, 0.06], [-0.03, 0.02], [-0.06, -0.07], [-0.1, -0.13]], 0.013, '#ffd257'); c.restore();
    bone([0.0, chest[1] + 0.02], [-0.07, 0.115], 0.046, 0.036, '#c4162f'); bone([-0.07, 0.115], back, 0.036, 0.026, '#e63a50'); bone(back, [back[0] + 0.02, back[1] + 0.002], 0.028, 0.026, '#0a2433');
    c.restore();
  };

  let air = [];
  const breathe = (x, y, n, r, vx = 0, vy = 0) => { for (let i = 0; i < n; i++) air.push({ x: x + (Math.random() - 0.5) * r * 3, y: y + (Math.random() - 0.5) * r * 3, r: r * (0.15 + Math.random() ** 2 * 0.6), vx: vx + (Math.random() - 0.5) * 1.6, vy: vy + (Math.random() - 0.5) * 1.6 - 0.6, life: 1 }); };

  // The whole trip, in seconds
  const OPEN = 0.5, SWALLOW = 0.95, LAND = 1.55, DONE = 2.35;
  const go = (link, from, quick) => {
    const project = document.querySelector(link.getAttribute('href')), heading = project.querySelector('h3'), tint = project.dataset.tint, W = innerWidth, H = innerHeight, small = Math.min(W, H);
    busy = true; box.hidden = false; air = []; const sharp = Math.min(devicePixelRatio || 1, 2);
    const shape = () => { water.width = Math.round(W * scale); water.height = Math.round(H * scale); gl.viewport(0, 0, water.width, water.height); }; shape();
    top.width = W * sharp; top.height = H * sharp; pen.setTransform(sharp, 0, 0, sharp, 0, 0); gl.uniform3fv(set.tint, hex(tint)); title.textContent = '';
    let jumped = false, landed = null, freed = false, t = 0, rush = 0, last = performance.now(), slow = 0; const [mx, my] = from, long = clamp(small * 0.36, 130, 330), side = mx > W * 0.5 ? 1 : -1;
    // he comes in from the nearer side of the page
    const start = [side > 0 ? Math.min(W + long * 1.2, mx + W * 0.5) : Math.max(-long * 1.2, mx - W * 0.5), clamp(my + H * 0.24, 0, H * 1.02)];

    const jump = () => {
      const root = document.documentElement; root.style.scrollBehavior = 'auto'; const hash = link.getAttribute('href'); if (location.hash === hash) project.scrollIntoView(); else location.hash = hash; if (Math.abs(project.getBoundingClientRect().top) > H) project.scrollIntoView(); root.style.scrollBehavior = '';
      project.classList.add('sudden', 'live'); const r = heading.getBoundingClientRect(), look = getComputedStyle(heading);
      title.textContent = heading.textContent; Object.assign(title.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', font: look.font, letterSpacing: look.letterSpacing, lineHeight: look.lineHeight }); landed = [r.left + r.width / 2, r.top + r.height / 2]; heading.style.visibility = 'hidden';
    };
    const finish = () => { heading.style.visibility = ''; box.hidden = true; busy = false; setTimeout(() => project.classList.remove('sudden'), 60); };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt * (quick ? 1.3 : 1);
      slow = slow * 0.9 + dt * 0.1; if (slow > 0.026 && scale > 0.4) { scale *= 0.75; slow = 0.012; shape(); }
      // the mouth opens, waits, then takes in the page
      const pull = into(part(t, OPEN, SWALLOW)), ready = out(part(t, 0, 0.34)), ex = mix(mx, W / 2, ease(part(t, OPEN - 0.05, SWALLOW))), ey = mix(my, H / 2, ease(part(t, OPEN - 0.05, SWALLOW)));
      const mouth = ready * (small < 600 ? 0.24 : 0.17) + pull * 3.2, exit = part(t, LAND, DONE), gate = exit ? 0.02 + into(exit) * 1.1 + ease(exit) * 0.75 : 0;
      rush += dt * mix(0.9, 3.4, ease(part(t, OPEN, SWALLOW))) * (1 - 0.6 * exit);
      if (t >= SWALLOW && !jumped) { jumped = true; jump(); }
      if (t >= LAND && !freed) { freed = true; box.classList.add('free'); dispatchEvent(new CustomEvent('arrive', { detail: { x: W / 2, y: H / 2 } })); breathe(W / 2, H / 2, 34, 26); }
      gl.uniform2f(set.size, water.width, water.height); gl.uniform2f(set.eye, ex / W * water.width, (1 - ey / H) * water.height); gl.uniform1f(set.t, t); gl.uniform1f(set.mouth, mouth); gl.uniform1f(set.gate, gate); gl.uniform1f(set.rush, rush); gl.drawArrays(gl.TRIANGLES, 0, 3);

      // the project's name rides in from the far end and settles where the heading is
      if (landed) { const k = part(t, SWALLOW - 0.02, LAND + 0.32), g = ease(k), grow = 0.06 + 0.94 * into(part(k, 0, 0.82)) + 0.1 * Math.sin(part(k, 0.5, 1) * Math.PI); title.style.opacity = part(k, 0.02, 0.2); title.style.transform = `translate(${((W / 2 - landed[0]) * (1 - g)).toFixed(1)}px, ${((H / 2 - landed[1]) * (1 - g)).toFixed(1)}px) scale(${grow.toFixed(4)})`; }

      pen.clearRect(0, 0, W, H); const kick = t * 15;
      if (t < OPEN + 0.22) {
        const k = part(t, 0.02, OPEN + 0.2), e = k * k * (2.2 - 1.2 * k), bend = Math.sin(e * Math.PI) * H * 0.05, x = mix(start[0], ex, e), y = mix(start[1], ey, e) + bend, ahead = Math.min(1, e + 0.04), angle = Math.atan2(mix(start[1], ey, ahead) + Math.sin(ahead * Math.PI) * H * 0.05 - y, (mix(start[0], ex, ahead) - x) || -side), size = long * mix(1.15, 0.2, into(e));
        swimmer(pen, x, y, size, angle, kick, 1 - part(k, 0.93, 1)); if (Math.random() < 0.8) breathe(x - Math.cos(angle) * size * 0.8, y - Math.sin(angle) * size * 0.8, 2, size * 0.09);
      } else if (t < LAND) {
        // riding the current: he circles the tunnel wall, nearer and nearer
        const k = part(t, OPEN + 0.22, LAND), a = 2.5 + side * k * 3.4, wide = small * mix(0.08, 0.3, k), x = W / 2 + Math.cos(a) * wide * 1.25, y = H / 2 + Math.sin(a) * wide * 0.8, size = long * mix(0.25, 0.8, k), angle = a + side * Math.PI / 2 + side * 0.25;
        swimmer(pen, x, y, size, angle, kick, part(k, 0, 0.15)); if (Math.random() < 0.7) breathe(x - Math.cos(angle) * size * 0.7, y - Math.sin(angle) * size * 0.7, 2, size * 0.07, (x - W / 2) * 0.02, (y - H / 2) * 0.02);
      } else {
        // out through the gate and off past the sign
        const k = part(t, LAND, DONE - 0.12), a = 2.5 + side * 3.4, wide = small * 0.3, x0 = W / 2 + Math.cos(a) * wide * 1.25, y0 = H / 2 + Math.sin(a) * wide * 0.8, e = k * (0.55 + 0.45 * k), x1 = W + long * 2.2, y1 = H * 0.16, bow = Math.sin(e * Math.PI) * H * 0.16, at = (q) => [mix(x0, x1, q), mix(y0, y1, q) + Math.sin(q * Math.PI) * H * 0.16], [x, y] = at(e), [nx, ny] = at(e + 0.02), size = long * mix(0.8, 1.7, e);
        swimmer(pen, x, y, size, Math.atan2(ny - y, nx - x), kick); if (k < 1) breathe(x - size * 0.7, y + size * 0.1, 3, size * 0.09, -1);
      }
      const f = dt * 60; pen.lineWidth = 1.6; for (const b of air) { b.x += b.vx * f; b.y += b.vy * f; b.life -= 0.017 * f; if (b.life <= 0) continue; pen.strokeStyle = `rgb(225 247 255 / ${(b.life * 0.85).toFixed(2)})`; pen.fillStyle = `rgb(190 236 255 / ${(b.life * 0.16).toFixed(2)})`; pen.beginPath(); pen.arc(b.x, b.y, b.r, 0, 7); pen.fill(); pen.stroke(); } air = air.filter((b) => b.life > 0);
      if (t < DONE + 0.05) requestAnimationFrame(frame); else { box.classList.remove('free'); title.style.opacity = 0; finish(); }
    };
    box.classList.remove('free'); title.style.opacity = 0; requestAnimationFrame(frame);
  };

  if (!calm) document.querySelectorAll('.index a, .rail a').forEach((link) => link.addEventListener('click', (e) => {
    if (busy) { e.preventDefault(); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || (!box && !build()) || !gl || gl.isContextLost()) return;
    e.preventDefault(); const r = link.getBoundingClientRect(), keyed = !e.clientX && !e.clientY; go(link, keyed ? [r.left + r.width / 2, r.top + r.height / 2] : [e.clientX, e.clientY], !!link.closest('.rail'));
  }));
}
