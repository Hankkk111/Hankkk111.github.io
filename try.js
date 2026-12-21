// A ball seen from the side: turn tips it over, spin rolls the seams round.
const drawBall = (c, x, y, r, turn, spin) => {
  const b = r * 0.62; c.save(); c.translate(x, y); c.rotate(turn);
  c.beginPath(); c.ellipse(0, 0, r, b, 0, 0, 6.2832); c.fillStyle = '#fbfaf5'; c.fill(); c.clip();
  c.fillStyle = '#c4162f'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * 1.02, 0, r * 0.4, b * 1.1, 0, 0, 6.2832); c.fill(); }
  c.fillStyle = 'rgb(10 36 51 / .16)'; c.beginPath(); c.ellipse(-r * 0.05, b * 1.05, r * 1.15, b * 0.75, 0, 0, 6.2832); c.fill();
  c.strokeStyle = '#0a2433'; c.lineWidth = Math.max(1, r * 0.045);
  for (let i = 0; i < 4; i++) { const a = spin + i * Math.PI / 2; if (Math.cos(a) < 0) continue; const h = b * Math.sin(a); c.beginPath(); c.ellipse(0, 0, r * 0.98, Math.abs(h), 0, h < 0 ? Math.PI : 0, h < 0 ? 6.2832 : Math.PI); c.stroke(); }
  c.restore();
};

// The last scene: out of the tunnel, over one tackle, under another, and down for a try.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t), out = (t) => 1 - (1 - t) ** 3, part = (t, a, b) => clamp((t - a) / (b - a));
  // seeded numbers, so the crowd is the same crowd every time
  const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

  /* ---- Players. Angles are in degrees: limbs hang from 0 (down) and swing forward, bodies lean from 0 (up). Lengths are shares of height. ---- */
  const TORSO = 0.275, ARM = 0.165, FORE = 0.15, THIGH = 0.235, SHIN = 0.235;
  const down = (deg, len) => { const a = deg * Math.PI / 180; return [Math.sin(a) * len, -Math.cos(a) * len]; };
  const up = (deg, len) => { const a = deg * Math.PI / 180; return [Math.sin(a) * len, Math.cos(a) * len]; };

  // One sprinting stride for a leg: phase, thigh, knee bend, pointed toe
  const STRIDE = [[0, 28, 18, 2], [0.12, 4, 30, 0], [0.25, -24, 14, 30], [0.36, -26, 62, 42], [0.5, -2, 118, 34], [0.65, 38, 112, 18], [0.8, 66, 84, 6], [0.92, 50, 34, 0], [1, 28, 18, 2]];
  const leg = (phase) => {
    phase = ((phase % 1) + 1) % 1; let i = 1; while (STRIDE[i][0] < phase) i++;
    const a = STRIDE[i - 1], b = STRIDE[i], t = ease((phase - a[0]) / (b[0] - a[0])) * 0.5 + (phase - a[0]) / (b[0] - a[0]) * 0.5;
    const thigh = mix(a[1], b[1], t), shin = thigh - mix(a[2], b[2], t); return [thigh, shin, shin + 90 - mix(a[3], b[3], t)];
  };
  const lowest = (thigh, shin, foot) => { const y = down(thigh, THIGH)[1] + down(shin, SHIN)[1]; return Math.min(y - 0.028, y + down(foot, 0.1)[1] - 0.012); };
  // A pose: hip height, lean, head, near leg x3, far leg x3, near arm x2, far arm x2
  const run = (phase, lean = 17, hold = true) => {
    const n = leg(phase), f = leg(phase + 0.5), beat = ((phase % 0.5) + 0.5) % 0.5, lift = beat > 0.29 ? 0.045 * Math.sin((beat - 0.29) / 0.21 * Math.PI) : 0;
    const far = n[0] * 0.95 - 14, near = hold ? -26 + Math.sin(phase * TAU * 2) * 4 : f[0] * 0.95 - 14;
    return [-Math.min(lowest(...n), lowest(...f)) + lift, lean, lean * 0.35, ...n, ...f, near, near + (hold ? 112 : 92), far, far + 92];
  };
  const HURDLE = [0.56, 26, 14, 88, 30, 100, -34, -118, -60, -30, 84, 62, 140];
  const LEAP = [0.5, 50, 30, 46, -38, 20, -40, -56, -10, 70, 90, 66, 88];
  const FLY = [0.5, 84, 52, -66, -94, -20, -84, -116, -46, 90, 92, 88, 92];
  const DROP = [0.27, 100, 66, -72, -108, -40, -88, -128, -60, 70, 66, 66, 64];
  const LAND = [0.13, 97, 62, -80, -138, -70, -96, -152, -84, 70, 74, 68, 72];
  const FLAT = [0.078, 87, 42, -86, -96, -96, -93, -84, -90, 72, 80, 70, 78];
  const KNEEL = [0.268, 4, -8, 10, -88, -92, -6, -92, -94, 172, 176, 166, 178];
  const JUMP = [0.52, 2, -10, 10, -14, 50, -8, -34, 26, 164, 172, 150, 168];
  const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

  const RED = { shirt: '#c4162f', far: '#8d1024', lit: '#e63a50', band: ['#ffffff'], shorts: '#ffffff', shortsFar: '#c9d6dc', sock: '#c4162f', sockFar: '#8d1024', top: '#ffffff', topFar: '#c9d6dc', hair: true, skin: '#d79a72', skinFar: '#a86f4e', cap: '#2a1a12', boot: '#ffd257', bootFar: '#c79a2c' };
  const MATE = { ...RED, skin: '#8a5636', skinFar: '#643b23', cap: '#1a1210', boot: '#ffffff', bootFar: '#b9c6cc' };
  const BUGS = { shirt: '#18181c', far: '#0c0c0f', lit: '#3a3a42', band: ['#ffc82e', '#ffc82e', '#ffc82e'], shorts: '#18181c', shortsFar: '#0c0c0f', sock: '#ffc82e', sockFar: '#b98d14', top: '#18181c', topFar: '#0c0c0f', skin: '#e0ab86', skinFar: '#ae7c5b', cap: '#ffc82e', boot: '#f2f5f6', bootFar: '#aab5ba' };
  const BUGS2 = { ...BUGS, hair: true, cap: '#120d0b', skin: '#9c6644', skinFar: '#70462c' };

  // Draws with the feet's ground line at y = 0 and the hip at x = 0. Returns where the ball is.
  const player = (c, pose, H, kit, hold, turn = 1) => {
    const [hipY, lean, look, nT, nS, nF, fT, fS, fF, nU, nL, fU, fL] = pose;
    c.save(); c.scale(turn, 1);
    const X = (p) => p[0] * H, Y = (p) => -p[1] * H, add = (p, q) => [p[0] + q[0], p[1] + q[1]];
    const bone = (a, b, ra, rb, fill) => {
      const ang = Math.atan2(Y(b) - Y(a), X(b) - X(a)); c.fillStyle = fill; c.beginPath();
      c.arc(X(a), Y(a), ra * H, ang + Math.PI / 2, ang - Math.PI / 2); c.arc(X(b), Y(b), rb * H, ang - Math.PI / 2, ang + Math.PI / 2); c.closePath(); c.fill();
    };
    const toward = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    const hip = [0, hipY], chest = add(hip, up(lean, TORSO)), neck = add(chest, up(mix(lean, look, 0.5), 0.05)), head = add(chest, up(mix(lean, look, 0.75), 0.128));
    const legs = (thigh, shin, foot, near) => {
      const knee = add(hip, down(thigh, THIGH)), ankle = add(knee, down(shin, SHIN)), toe = add(ankle, down(foot, 0.105)), heel = add(ankle, down(foot + 180, 0.022));
      const skin = near ? kit.skin : kit.skinFar;
      bone(knee, ankle, 0.043, 0.027, skin); bone(hip, knee, 0.066, 0.044, skin);
      bone(toward(knee, ankle, 0.3), ankle, 0.043, 0.029, near ? kit.sock : kit.sockFar); { const m = toward(knee, ankle, 0.27), a = Math.atan2(Y(ankle) - Y(knee), X(ankle) - X(knee)); c.save(); c.translate(X(m), Y(m)); c.rotate(a); c.fillStyle = near ? kit.top : kit.topFar; c.beginPath(); c.roundRect(-0.004 * H, -0.0435 * H, 0.04 * H, 0.087 * H, 0.012 * H); c.fill(); c.restore(); }
      bone(add(heel, [0, -0.004]), add(toe, [0, -0.004]), 0.028, 0.019, near ? kit.boot : kit.bootFar);
      bone(hip, toward(hip, knee, 0.54), 0.074, 0.064, near ? kit.shorts : kit.shortsFar);
    };
    const arm = (upper, fore, near) => {
      const elbow = add(shoulder, down(upper, ARM)), hand = add(elbow, down(fore, FORE)), skin = near ? kit.skin : kit.skinFar;
      bone(elbow, hand, 0.034, 0.023, skin); bone(hand, add(hand, down(fore, 0.018)), 0.027, 0.024, skin); bone(shoulder, elbow, 0.045, 0.036, skin);
      bone(shoulder, toward(shoulder, elbow, 0.78), 0.052, 0.043, near ? kit.shirt : kit.far); return hand;
    };
    const shoulder = add(chest, up(lean, -0.03));
    // when both hands are on the ball, bend the elbows to reach it
    let ball = null, arms = [nU, nL, fU, fL];
    if (hold && hold !== 'tuck') {
      ball = add(shoulder, hold);
      const bent = lean > 72 ? -1 : 1, reach = (target, bend) => {
        const dx = target[0] - shoulder[0], dy = target[1] - shoulder[1], d = Math.min(Math.hypot(dx, dy), ARM + FORE - 0.002), base = Math.atan2(dx, -dy), k = Math.acos(clamp((ARM * ARM + d * d - FORE * FORE) / (2 * ARM * d), -1, 1));
        const a = base - bend * k, e = [shoulder[0] + Math.sin(a) * ARM, shoulder[1] - Math.cos(a) * ARM]; return [a * 180 / Math.PI, Math.atan2(target[0] - e[0], -(target[1] - e[1])) * 180 / Math.PI];
      };
      const side = up(lean, 0.022); arms = [...reach([ball[0] - side[0] - 0.02, ball[1] - side[1] - 0.02], bent), ...reach([ball[0] + side[0] - 0.03, ball[1] + side[1] + 0.02], bent)];
    }
    arm(arms[2], arms[3], false); legs(fT, fS, fF, false);
    bone(neck, chest, 0.036, 0.045, kit.skinFar);
    bone(chest, hip, 0.092, 0.07, kit.shirt);
    // hoops and light, kept inside the shirt
    c.save(); { const a = Math.atan2(Y(hip) - Y(chest), X(hip) - X(chest)); c.beginPath(); c.arc(X(chest), Y(chest), 0.092 * H, a + Math.PI / 2, a - Math.PI / 2); c.arc(X(hip), Y(hip), 0.07 * H, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.clip();
      c.translate(X(chest), Y(chest)); c.rotate(a);
      c.fillStyle = kit.lit; c.fillRect(-0.12 * H, 0.032 * H, 0.5 * H, 0.09 * H);
      kit.band.forEach((shade, i) => { c.fillStyle = shade; const w = kit.band.length > 1 ? 0.042 : 0.05; c.fillRect((kit.band.length > 1 ? -0.02 + i * 0.088 : 0.075) * H, -0.12 * H, w * H, 0.24 * H); });
    } c.restore();
    if (hold === 'tuck') { ball = add(chest, add(up(lean, -0.115), [0.075, 0])); drawBall(c, X(ball), Y(ball), 0.083 * H, 0.35 + lean / 90, 0.9); }
    legs(nT, nS, nF, true);
    bone(add(hip, up(lean, 0.035)), hip, 0.071, 0.077, kit.shorts);
    // head, with a scrum cap
    c.save(); c.translate(X(head), Y(head)); c.rotate(mix(lean, look, 0.8) * Math.PI / 180);
    c.fillStyle = kit.skin; c.beginPath(); c.ellipse(0.004 * H, 0, 0.056 * H, 0.066 * H, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0.022 * H, 0.03 * H, 0.036 * H, 0.036 * H, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(0.054 * H, -0.012 * H); c.lineTo(0.073 * H, 0.012 * H); c.lineTo(0.052 * H, 0.018 * H); c.fill();
    c.fillStyle = kit.cap; c.beginPath(); c.moveTo(0.054 * H, -0.03 * H); c.bezierCurveTo(0.045 * H, -0.086 * H, -0.062 * H, -0.09 * H, -0.063 * H, -0.004 * H);
    if (kit.hair) { c.bezierCurveTo(-0.063 * H, 0.022 * H, -0.052 * H, 0.032 * H, -0.04 * H, 0.034 * H); c.lineTo(-0.022 * H, -0.008 * H); c.lineTo(0.004 * H, -0.012 * H); c.lineTo(0.01 * H, -0.036 * H); c.closePath(); c.fill(); }
    else {
      c.bezierCurveTo(-0.063 * H, 0.03 * H, -0.045 * H, 0.047 * H, -0.026 * H, 0.05 * H); c.lineTo(0.006 * H, 0.034 * H); c.lineTo(0.012 * H, -0.024 * H); c.closePath(); c.fill();
      c.strokeStyle = kit.cap; c.lineWidth = 0.009 * H; c.beginPath(); c.moveTo(-0.008 * H, 0.036 * H); c.lineTo(0.028 * H, 0.064 * H); c.stroke();
    }
    c.fillStyle = kit.skinFar; c.beginPath(); c.arc(-0.014 * H, 0.008 * H, 0.011 * H, 0, TAU); c.fill(); c.fillStyle = '#1b1410'; c.beginPath(); c.arc(0.036 * H, -0.008 * H, 0.0065 * H, 0, TAU); c.fill();
    c.restore();
    if (ball && hold !== 'tuck') drawBall(c, X(ball), Y(ball), 0.083 * H, -(lean - 90) * Math.PI / 180 * 0.3, 0.9);
    arm(arms[0], arms[1], true);
    c.restore();
    return ball && [ball[0] * turn, ball[1]];
  };

  /* ---- The ground, in metres: x along the pitch with the try line at 0, z away from us, y up. ---- */
  const stage = document.getElementById('match'), view = document.getElementById('pitch'), c = view.getContext('2d');
  const DEEP = 12, FAR = 25, RUN = 8.4, START = -30, LEAVE = -3.3, DOWN = -0.07;
  const AIR = (LEAVE - START) / RUN, HIT = AIR + 0.75, UP = HIT + 1.1, END = 5.3;   // seconds
  const HOP = 1.85, HOPX = START + RUN * HOP;
  let sharp = 1, w = 0, h = 0, S = 1, H = 1, vx = 0, hor = 0, gy = 0, cam = START, focus = 0.4, crowd = [], waveAt = -1e6, lamp, beam, wall = 0;
  const near = (z) => DEEP / (DEEP + z);
  const at = (x, z, y = 0) => { const s = near(z); return [vx + ((x - cam) * S + focus * w - vx) * s, hor + (gy - hor) * s - y * S * s, s]; };

  const size = () => {
    w = view.clientWidth; const dpr = Math.min(w < 700 ? 2 : 1.75, devicePixelRatio || 1) * sharp; h = view.clientHeight; view.width = w * dpr; view.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.min(h * 0.2, w * 0.27); H = 1.86 * S; hor = h * 0.4; gy = h * 0.8; vx = w * (w < 700 ? 1.3 : 1.24);
    // two layers of heads, so the crowd can bounce out of step
    const random = seeded(7), high = Math.round(h * (w < 700 ? 0.3 : 0.345)), gap = Math.max(7, h * 0.0125);
    crowd = [0, 1].map((layer) => {
      const tile = document.createElement('canvas'); tile.width = 1200; tile.height = high; const k = tile.getContext('2d');
      for (let y = gap, row = 0; y < high; y += gap, row++) for (let x = (row % 2) * gap * 0.5; x < 1200; x += gap * 1.02) {
        if ((random() < 0.5) !== !!layer || random() < 0.07 || Math.abs(y / high - 0.44) < 0.035) continue;
        const shade = random(); k.globalAlpha = 0.3 + 0.6 * y / high;
        k.fillStyle = shade < 0.3 ? '#a3263a' : shade < 0.42 ? '#d9e6ec' : shade < 0.7 ? '#2f5876' : shade < 0.86 ? '#1f3f59' : '#7a8f9c'; k.fillRect(x - gap * 0.36, y + gap * 0.12, gap * 0.72, gap * 0.6);
        k.fillStyle = ['#c98f6b', '#8a5636', '#e0ab86', '#5f3b28'][random() * 4 | 0]; k.beginPath(); k.arc(x, y, gap * 0.27, 0, TAU); k.fill();
      }
      return tile;
    });
    { const both = document.createElement('canvas'); both.width = 1200; both.height = high; const k = both.getContext('2d'); k.drawImage(crowd[0], 0, 0); k.drawImage(crowd[1], 0, 0); crowd.push(both); }
    beam = document.createElement('canvas'); beam.width = 200; beam.height = 256; { const k = beam.getContext('2d'), g = k.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgb(207 234 255 / .075)'); g.addColorStop(1, 'rgb(207 234 255 / 0)'); k.fillStyle = g; k.beginPath(); k.moveTo(66, 0); k.lineTo(78, 0); k.lineTo(200, 256); k.lineTo(0, 256); k.fill(); }
    lamp = document.createElement('canvas'); lamp.width = lamp.height = 256; const g = lamp.getContext('2d'), glow = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    glow.addColorStop(0, 'rgb(235 248 255 / .9)'); glow.addColorStop(0.12, 'rgb(205 234 255 / .42)'); glow.addColorStop(0.45, 'rgb(150 205 245 / .12)'); glow.addColorStop(1, 'rgb(150 205 245 / 0)'); g.fillStyle = glow; g.fillRect(0, 0, 256, 256);
  };

  const BOARDS = ['SQL', 'Python', 'C# and .NET', 'Java', 'TypeScript', 'React', 'AWS', 'Data analysis'];
  const quad = (x1, x2, z1, z2, fill) => { const p = [at(x1, z1), at(x2, z1), at(x2, z2), at(x1, z2)]; c.fillStyle = fill; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.fill(); };
  const flashes = Array.from({ length: 46 }, ((r) => () => [r(), r(), r() * 5])(seeded(31)));
  const drops = Array.from({ length: 70 }, ((r) => () => [r(), r(), 0.6 + r() * 0.7])(seeded(12)));

  const backdrop = (now, cheer) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.5); sky.addColorStop(0, '#050f22'); sky.addColorStop(1, '#143a5c'); c.fillStyle = sky;
    const edge = at(0, FAR)[1], boards = 1.15 * S * near(FAR), base = edge - boards, high = crowd[0].height, top = base - high, slide = (cam - START) * S * near(FAR) * 0.92;
    c.fillRect(0, -h * 0.1, w, top + h * 0.12); c.fillStyle = '#0b2136'; c.fillRect(0, top, w, high + 2);
    const since = (now - waveAt) / 3200;
    if (since < 1) { // a wave runs through the stand, one narrow slice at a time
      const crest = (since * 1.5 - 0.25) * w, cut = Math.max(12, w / 60); for (let x = 0; x < w; x += cut) { const sx = Math.floor((x + slide) % 1200), lift = h * 0.085 * Math.exp(-(((x - crest) / (w * 0.08)) ** 2)), span = Math.min(cut + 1, 1200 - sx); c.drawImage(crowd[2], sx, 0, span, high, x, top - lift, span, high + lift); if (span < cut) c.drawImage(crowd[2], 0, 0, cut - span + 1, high, x + span, top - lift, cut - span + 1, high + lift); }
      const arms = c.createLinearGradient(crest - w * 0.13, 0, crest + w * 0.13, 0); arms.addColorStop(0, 'rgb(255 228 160 / 0)'); arms.addColorStop(0.5, 'rgb(255 228 160 / .5)'); arms.addColorStop(1, 'rgb(255 228 160 / 0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = arms; c.fillRect(crest - w * 0.13, top - h * 0.03, w * 0.26, high + h * 0.03); c.restore();
    } else for (const i of cheer ? [0, 1] : [2]) { const hop = cheer ? Math.abs(Math.sin(now / 150 + i * 1.6)) * -h * 0.008 * cheer : 0; for (let x = Math.round(-(slide % 1200)); x < w; x += 1200) c.drawImage(crowd[i], x, top + hop); }
    c.fillStyle = '#17405f'; c.fillRect(0, top + high * 0.41, w, high * 0.035); c.fillStyle = '#d6ecf7'; c.fillRect(0, top + high * 0.447, w, 2);
    // roof and lights
    c.fillStyle = '#04101f'; c.beginPath(); c.moveTo(0, top + h * 0.012); c.lineTo(w, top + h * 0.012); c.lineTo(w, top - h * 0.02); c.lineTo(0, top - h * 0.035); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; const lampGap = Math.max(300, w * 0.31);
    for (let x = -((slide * 0.8) % lampGap) - lampGap * 0.2; x < w + lampGap; x += lampGap) {
      const r = h * (0.5 + 0.06 * (cheer || 0)); c.globalAlpha = 0.85; c.drawImage(lamp, x - r / 2, top - r / 2 - h * 0.03, r, r);
      c.globalAlpha = 1; c.drawImage(beam, x - h * 0.24, top, h * 0.66, h * 0.62);
      c.fillStyle = '#f4fbff'; const d = h * 0.006; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(x + (i - 2.5) * d * 2.7, top - h * 0.03 + (j - 0.5) * d * 2.7, d, 0, TAU); c.fill(); }
    }
    // phones and cameras in the stand
    for (const [fx, fy, fp] of flashes) { const t = (now / 1000 * (cheer ? 1.7 : 0.45) + fp) % 5; if (t > 0.22) continue; const x = ((fx * 1.6 * w - slide) % (1.2 * w) + 1.2 * w) % (1.2 * w), r = h * 0.05 * (1 - t / 0.22); c.globalAlpha = cheer ? 1 : 0.5; c.drawImage(lamp, x - r, top + fy * high * 0.92 - r, r * 2, r * 2); }
    c.restore();
    return { edge, boards, base, top, high };
  };

  const pitch = ({ edge, boards }) => {
    // advertising boards carry the tools I use
    const s = near(FAR), wide = 8.5, from = Math.floor((cam + ((0 - vx) / s + vx - focus * w) / S) / wide) - 1, to = Math.ceil((cam + ((w - vx) / s + vx - focus * w) / S) / wide) + 1;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `750 ${(boards * 0.6).toFixed(1)}px "Hanken Grotesk", sans-serif`;
    for (let i = from; i <= to; i++) {
      const a = at(i * wide, FAR)[0], b = at((i + 1) * wide, FAR)[0], k = ((i % 8) + 8) % 8;
      c.fillStyle = ['#c4162f', '#0b4a66', '#ffffff', '#0a2433'][k % 4]; c.fillRect(a, edge - boards, b - a + 1, boards); c.fillStyle = k % 4 === 2 ? '#0a2433' : '#ffffff'; c.fillText(BOARDS[k], (a + b) / 2, edge - boards * 0.47);
    }
    c.fillStyle = '#0f5a36'; c.fillRect(0, edge, w, h - edge);
    const front = DEEP * (hor - gy) / (hor - h * 1.06) - DEEP, reach = Math.ceil(w * 2.4 / (S * s) / 5) * 5, first = Math.floor((cam - reach) / 5) * 5;
    for (let x = first; x < cam + reach * 1.6; x += 10) if (x < 10) quad(x, Math.min(10, x + 5), front, FAR, '#1c7f49');
    for (let x = first + 5; x < cam + reach * 1.6; x += 10) if (x < 10) quad(x, Math.min(10, x + 5), front, FAR, '#176f40');
    const chalk = 'rgb(255 255 255 / .92)';
    for (const x of [-22, 0, 10]) quad(x - 0.07, x + 0.07, front, FAR, chalk);
    for (const x of [-5, -10]) for (let z = -2; z < FAR; z += 3) quad(x - 0.06, x + 0.06, z, z + 1.4, 'rgb(255 255 255 / .7)');
    for (let x = Math.floor((cam - 12) / 4) * 4; x < cam + 24 && x < 10; x += 4) quad(x, x + 1.6, 3.4, 3.62, 'rgb(255 255 255 / .7)');
    quad(cam - 14, Math.min(10, cam + 26), -2.7, -2.56, chalk);
    // light pools on the grass
    const pool = c.createRadialGradient(w * 0.5, gy, 0, w * 0.5, gy, w * 0.75); pool.addColorStop(0, 'rgb(190 255 170 / .2)'); pool.addColorStop(1, 'rgb(3 26 22 / .42)'); c.fillStyle = pool; c.fillRect(0, edge, w, h - edge);
  };

  const posts = () => {
    const tall = 5.1, bar = 2.15, a = 6, b = 12, r = 0.07;
    const pole = (z, y1, y2, thick, fill) => { const [x, y, s] = at(0, z, y1), [, t] = at(0, z, y2); c.fillStyle = fill; c.fillRect(x - thick * S * s, t, thick * 2 * S * s, y - t); };
    pole(b, 0, tall, r, '#dfeaf0'); const p = at(0, a, bar), q = at(0, b, bar); c.strokeStyle = '#ffffff'; c.lineWidth = r * 2 * S * p[2] * 0.9; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    pole(b, 0, 1.25, 0.17, '#a01226'); pole(a, 0, tall, r, '#ffffff'); pole(a, 0, 1.25, 0.17, '#c4162f'); pole(a, 0, 1.25, 0.05, '#e63a50');
  };
  const flag = (now, knock) => {
    const [x, y, s] = at(0, -2.63), k = S * s; c.save(); c.translate(x, y); c.rotate(Math.sin(now / 90) * 0.18 * knock); c.fillStyle = '#ffffff'; c.fillRect(-0.03 * k, -1.25 * k, 0.06 * k, 1.25 * k);
    const f = Math.sin(now / 260) * 0.05 * k; c.fillStyle = '#ffd257'; c.beginPath(); c.moveTo(0.03 * k, -1.25 * k); c.quadraticCurveTo(0.2 * k, -1.3 * k + f, 0.46 * k, -1.12 * k + f); c.quadraticCurveTo(0.2 * k, -1.0 * k + f, 0.03 * k, -0.95 * k); c.fill(); c.restore();
  };

  const stand = (x, z, pose, kit, hold, turn) => {
    const [px, py, s] = at(x, z), size = H * s, flat = clamp((pose[1] - 40) / 50), air = clamp((pose[0] - 0.5) * 3);
    c.fillStyle = `rgb(3 30 22 / ${0.42 - air * 0.2})`; c.beginPath(); c.ellipse(px + size * 0.1 * flat * (turn || 1), py + size * 0.012, size * mix(0.2, 0.46, flat) * (1 - air * 0.25), size * 0.035, 0, 0, TAU); c.fill();
    c.save(); c.translate(px, py); const ball = player(c, pose, size, kit, hold, turn); c.restore(); return ball && [px + ball[0] * size, py - ball[1] * size];
  };

  /* ---- Who is where, at a given second ---- */
  const strideAt = (x) => x / 4.1;
  const hero = (t) => {
    if (t < AIR) {
      const x = START + RUN * t; let pose = run(strideAt(x)); const hop = part(t, HOP - 0.3, HOP + 0.3);
      if (hop > 0 && hop < 1) { const k = Math.sin(hop * Math.PI); pose = blend(pose, HURDLE, Math.min(1, k * 1.5)); pose[0] += k * 0.3; }
      const set = part(t, AIR - 0.12, AIR); return { x, pose: set ? blend(pose, LEAP, set * 0.6) : pose, hold: 'tuck' };
    }
    if (t < HIT) {
      const u = part(t, AIR, HIT), x = mix(LEAVE, DOWN, u), from = blend(run(strideAt(LEAVE)), LEAP, 0.6);
      const pose = u < 0.22 ? blend(from, LEAP, u / 0.22) : u < 0.55 ? blend(LEAP, FLY, ease((u - 0.22) / 0.33)) : u < 0.82 ? blend(FLY, DROP, ease((u - 0.55) / 0.27)) : blend(DROP, LAND, (u - 0.82) / 0.18);
      const keys = [[0, 0.1, -0.12], [0.22, 0.17, -0.08], [0.55, 0.3, -0.03], [0.82, 0.26, -0.15], [1, 0.27, -0.045]]; let i = 1; while (keys[i][0] < u) i++;
      const k = (u - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]); return { x, pose, hold: [mix(keys[i - 1][1], keys[i][1], k), mix(keys[i - 1][2], keys[i][2], k)] };
    }
    const slide = out(part(t, HIT, HIT + 0.8)), rise = ease(part(t, UP, UP + 0.75)), pose = blend(blend(LAND, FLAT, part(t, HIT, HIT + 0.35)), KNEEL, rise);
    return { x: DOWN + slide * 1.3 + rise * 0.5, pose, hold: [mix(0.27, 0.03, rise), mix(-0.035, 0.29, ease(part(rise, 0.3, 1)))] };
  };
  const tackle = (t, from, go, speed, lands, dir) => {
    // runs, throws himself forward, and ends up on the grass
    if (t < go) { const x = from + dir * speed * t; return { x, pose: run(strideAt(x) * dir + 0.3, 20, false) }; }
    const x0 = from + dir * speed * go, u = part(t, go, go + 0.5), rest = out(part(t, go + 0.5, go + 1.2)), first = blend(run(strideAt(x0) * dir + 0.3, 20, false), LEAP, ease(part(u, 0, 0.35)));
    const pose = u < 0.35 ? first : u < 0.7 ? blend(LEAP, [0.36, ...FLY.slice(1)], ease((u - 0.35) / 0.35)) : blend([0.36, ...FLY.slice(1)], FLAT, ease((u - 0.7) / 0.3)); return { x: mix(x0, lands, u) + dir * rest * 0.7, pose };
  };
  const friend = (t) => { const x = Math.min(-2.5, -26 + 7.6 * (t - 0.6)), there = part(x, -4.2, -2.5); const pose = run(strideAt(x), 14, false); return { x, there, pose }; };

  /* ---- Grass, streamers and the moment itself ---- */
  let bits = [], streamers = [], t = 0, hitAt = 0, last = 0, seen = false;
  const kick = (x, y, n, power) => { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.08 + Math.random() * 0.84), v = (0.3 + Math.random()) * power; bits.push({ x: x + (Math.random() - 0.5) * S * 0.5, y, vx: Math.cos(a) * v + power * 0.25, vy: Math.sin(a) * v, r: 1.5 + Math.random() * S * 0.022, a: Math.random() * TAU, spin: (Math.random() - 0.5) * 0.4, shade: ['#2fa35f', '#43bf74', '#0f5a36', '#6b4a2c', '#8fdc9f'][Math.random() * 5 | 0] }); } };
  const party = () => { streamers = Array.from({ length: w < 700 ? 90 : 170 }, () => ({ x: Math.random() * w, y: -Math.random() * h * 0.9, v: 1.6 + Math.random() * 2.4, sway: Math.random() * TAU, r: 4 + Math.random() * 6, shade: ['#c4162f', '#ffffff', '#ffd257', '#e63a50'][Math.random() * 4 | 0] })); };

  const letters = (now) => {
    const word = 'TRY!'; let px = h * 0.6; c.save(); c.font = `900 ${px}px "Hanken Grotesk", sans-serif`; px *= Math.min(1, w * (w < 700 ? 0.88 : 0.72) / (c.measureText(word).width * 0.93)); c.font = `900 ${px}px "Hanken Grotesk", sans-serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const spans = [...word].map((l) => c.measureText(l).width * 0.93), total = spans.reduce((a, b) => a + b, 0); let x = (w - total) / 2; const y = hor + (gy - hor) * near(4.4);
    [...word].forEach((l, i) => {
      const k = clamp((now - hitAt - 60 - i * 85) / 300); if (k > 0) {
        const grow = 1 + (1 - out(k)) * 1.5, beat = 1 + Math.max(0, Math.sin((now - hitAt) / 210 - i * 0.7)) * 0.018; c.fillStyle = `rgb(3 30 22 / ${0.34 * k})`; c.beginPath(); c.ellipse(x + spans[i] * 0.56, y + px * 0.012, spans[i] * 0.52, px * 0.03, 0, 0, TAU); c.fill(); c.save(); c.translate(x + spans[i] / 2, y - px * 0.35); c.rotate((i % 2 ? 0.03 : -0.035)); c.scale(grow * beat, grow * beat);
        c.globalAlpha = Math.min(1, k * 2); c.textAlign = 'center'; c.fillStyle = '#7d0d1e'; c.fillText(l, px * 0.022, px * 0.375); c.fillStyle = '#ffffff'; c.fillText(l, 0, px * 0.35); c.restore();
      } x += spans[i];
    }); c.restore();
  };
  const score = (now) => {
    const small = w < 700, k = small ? 0.8 : 1, x = Math.max(small ? 16 : 48, (w - 1240) / 2 + 48), y = small ? 112 : 88, hi = 42 * k, seconds = clamp(Math.floor(t / END * 9) + 52, 52, 60), won = hitAt && now > hitAt + 250;
    c.save(); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `700 ${19 * k}px "Hanken Grotesk", sans-serif`; let at0 = x;
    const cell = (text, wide, back, ink) => { c.fillStyle = back; c.fillRect(at0, y, wide * k, hi); c.fillStyle = ink; c.fillText(text, at0 + 13 * k, y + hi * 0.53); at0 += wide * k; };
    cell('Hank', 70, '#c4162f', '#fff'); cell(won ? '20' : '15', 50, won && now - hitAt < 2600 && Math.floor(now / 180) % 2 ? '#ffffff' : '#ffd257', '#0a2433'); cell('Bugs', 68, '#18181c', '#ffc82e'); cell('17', 48, '#ffffff', '#0a2433'); cell(seconds > 59 ? '80:00' : '79:' + seconds, 78, '#0a2433', '#fff'); c.restore();
  };

  // The way in: a tunnel through the red of the section above
  const gap = (grow) => 0.19 * Math.exp(grow * 2.95); // walking pace feels even when the size grows by the same share each step
  const tunnel = (grow) => {
    if (grow >= 1) return; const cx = w * 0.5, foot = h * mix(0.7, 1.2, grow * grow), k = gap(grow), half = (n) => w * 0.5 * n + 40;
    const open = (n, lift) => { const W = half(n), T = h * 0.62 * n + 40, r = Math.min(W, T) * 0.55, base = foot + lift; c.moveTo(cx - W, base); c.lineTo(cx - W, base - T + r); c.quadraticCurveTo(cx - W, base - T, cx - W + r, base - T); c.lineTo(cx + W - r, base - T); c.quadraticCurveTo(cx + W, base - T, cx + W, base - T + r); c.lineTo(cx + W, base); c.closePath(); };
    for (const [n, lift, shade] of [[k, 0, '#5c0815'], [k * 1.22, h * 0.06 * k, '#8d1024'], [k * 1.62, h * 0.18 * k, '#c4162f']]) { c.fillStyle = shade; c.beginPath(); c.rect(0, 0, w, h); open(n, lift); c.fill('evenodd'); }
    // floodlight spilling down the tunnel floor
    const spill = c.createLinearGradient(0, foot, 0, h); spill.addColorStop(0, 'rgb(255 236 225 / .5)'); spill.addColorStop(1, 'rgb(255 236 225 / 0)'); c.fillStyle = spill; c.beginPath(); c.moveTo(cx - half(k), foot); c.lineTo(cx + half(k), foot); c.lineTo(cx + half(k) * 1.9, h); c.lineTo(cx - half(k) * 1.9, h); c.fill();
  };

  const draw = (now) => {
    const me = hero(t), shown = hitAt ? now - hitAt : -1, cheer = hitAt ? clamp(shown / 300) * mix(1, 0.55, clamp((shown - 2500) / 3000)) : 0;
    focus = mix(w < 700 ? 0.36 : 0.36, w < 700 ? 0.44 : 0.48, ease(part(t, AIR - 0.6, HIT + 0.5))); cam = me.x;
    c.save(); c.clearRect(0, 0, w, h);
    const zoom = 1 + 0.07 * ease(part(t, AIR, HIT)) - 0.03 * ease(part(t, UP, UP + 0.8)), shake = hitAt && !calm ? Math.max(0, 1 - shown / 420) * h * 0.012 : 0;
    // from inside the tunnel the pitch is far away
    const away = wall < 1 ? clamp((w * gap(wall) + 80) / w * 1.5, 0.36, 1) : 1; if (away < 1) { c.translate(w * 0.5, h * mix(0.7, 0.86, clamp((away - 0.3) / 0.7))); c.scale(away, away); c.translate(-w * 0.5, -h * 0.86); }
    c.translate(w * focus + Math.sin(now / 23) * shake, gy + Math.cos(now / 17) * shake); c.scale(zoom, zoom); c.translate(-w * focus, -gy);
    const place = backdrop(now, cheer);
    pitch(place); posts(); if (hitAt) letters(now);
    const pal = friend(t); if (t > 1) { const hop = pal.there >= 1 ? Math.abs(Math.sin(now / 190)) : 0, pose = pal.there > 0 ? blend(pal.pose, [JUMP[0] + hop * 0.14, ...JUMP.slice(1)], pal.there) : pal.pose; stand(pal.x, 3.2, pose, MATE); }
    const chase = tackle(t, START - 2.5, AIR + 0.02, 8.25, -2.35, 1); stand(chase.x, 0.55, chase.pose, BUGS);
    const block = tackle(t, HOPX + 2.1 + 5.2 * (HOP - 0.35), HOP - 0.35, 5.2, HOPX + 0.2, -1); if (block.x > cam - 14) stand(block.x, 0.12, block.pose, BUGS2, null, -1);
    const ball = stand(me.x, 0, me.pose, RED, me.hold);
    flag(now, hitAt ? Math.max(0, 1 - shown / 1500) : 0);
    for (const b of bits) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.shade; c.fillRect(-b.r, -b.r * 0.35, b.r * 2, b.r * 0.7); c.restore(); }
    c.strokeStyle = 'rgb(214 238 255 / .2)'; c.lineWidth = 1; c.beginPath(); if (!calm) for (const [dx, dy, v] of drops) { const y = (dy * h + now * v * 0.9) % h, x = ((dx * w * 1.2 - now * v * 0.14 - cam * S * 0.5) % (w * 1.2) + w * 1.2) % (w * 1.2); c.moveTo(x, y); c.lineTo(x - 5 * v, y + 26 * v); } c.stroke();
    for (const s of streamers) { c.save(); c.translate(s.x + Math.sin(s.sway + now / 480) * 16, s.y); c.rotate(s.sway + now / 330); c.fillStyle = s.shade; c.fillRect(-s.r, -s.r * 0.35 * Math.cos(now / 170 + s.sway), s.r * 2, s.r * 0.7 * Math.cos(now / 170 + s.sway)); c.restore(); }
    c.restore();
    // the grass runs on into the next section
    const join = c.createLinearGradient(0, h * 0.84, 0, h); join.addColorStop(0, 'rgb(18 102 60 / 0)'); join.addColorStop(1, 'rgb(18 102 60 / 1)'); c.fillStyle = join; c.fillRect(0, h * 0.84, w, h * 0.16 + 1);
    if (t > 0.7) score(now);
    tunnel(wall); return ball;
  };

  view.addEventListener('click', (e) => { const y = (e.clientY - view.getBoundingClientRect().top) / h; if (calm || wall < 1 || y > 0.47) return; waveAt = performance.now(); dispatchEvent(new CustomEvent('secret', { detail: 'wave' })); });
  view.addEventListener('pointermove', (e) => { view.style.cursor = !calm && wall >= 1 && (e.clientY - view.getBoundingClientRect().top) / h < 0.47 ? 'pointer' : ''; });

  if (calm) { const still = () => { size(); t = UP + 1; hitAt = 1; wall = 1; draw(5000); }; document.fonts.load('900 100px "Hanken Grotesk"').then(still); addEventListener('resize', still); }
  else {
    let going = false, pace = 0.016;
    const frame = (now) => {
      const box = stage.getBoundingClientRect(), tall = innerHeight, room = box.height - tall; if (box.bottom < 0 || box.top > tall) { going = false; seen = false; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!seen) { seen = true; if (box.top < -room * 0.9) { t = END + 2; hitAt = now - 4000; } else { t = 0; hitAt = 0; bits = []; streamers = []; } }
      if (box.top > 0) { if (t < HIT) t = 0; wall = 0.16 * (1 - box.top / tall); if (t >= HIT) { t = 0; hitAt = 0; bits = []; streamers = []; } }
      else {
        // it plays by itself once you arrive, and hurries if you scroll faster
        const aim = clamp(-box.top / room) * END, slow = t > AIR + 0.15 && t < HIT ? 0.62 : 1; t += Math.max(dt * slow, Math.min(dt * 3.2, (aim - t) * Math.min(1, dt * 6)));
        wall = mix(0.16, 1, part(t, 0, 0.95));
        if (t >= HIT && !hitAt) { hitAt = now; kick(w * focus + 0.55 * H, gy, w < 700 ? 90 : 170, S * 0.075); party(); }
      }
      const f = dt * 60; for (const b of bits) { b.x += b.vx * f; b.y += b.vy * f; b.vy += S * 0.0026 * f; b.a += b.spin * f; } bits = bits.filter((b) => b.y < gy + S * 0.35);
      for (const s of streamers) s.y += s.v * f; streamers = streamers.filter((s) => s.y < h + 20); if (hitAt && now - hitAt < 9000 && streamers.length < 60) streamers.push({ x: Math.random() * w, y: -10, v: 1.6 + Math.random() * 2, sway: Math.random() * TAU, r: 4 + Math.random() * 6, shade: ['#c4162f', '#ffffff', '#ffd257'][Math.random() * 3 | 0] });
      if (t < AIR && t > 0.5 && Math.random() < 0.16) kick(w * focus - 0.1 * H, gy, 2, S * 0.022);
      // a slower machine gets a softer picture, not a slower game
      if (t > 0 && dt < 0.05) { pace = pace * 0.95 + dt * 0.05; if (pace > 0.0205 && sharp > 0.6) { sharp *= 0.82; pace = 0.016; size(); } }
      draw(now); requestAnimationFrame(frame);
    };
    const wake = () => { if (!going) { going = true; last = performance.now(); requestAnimationFrame(frame); } };
    size(); addEventListener('resize', size); document.fonts.load('900 100px "Hanken Grotesk"').then(size);
    new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting && wake()), { rootMargin: '10%' }).observe(stage);
  }
  // for tests: draw one chosen second
  stage.at = (second) => { size(); t = second; wall = mix(0.16, 1, part(t, 0, 0.95)); hitAt = second >= HIT ? 1000 : 0; if (hitAt && !streamers.length) party(); draw(1000 + Math.max(0, second - HIT) * 1000); };
}

// Contact: a ball drops onto the grass, and goes up again when the email is copied.
{
  const view = document.getElementById('ball'), c = view.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let w = 0, h = 0, r = 0, b = null, going = false, bits = [];
  const place = [0, 0], rest = () => place;
  const settle = () => { const box = view.getBoundingClientRect(), title = document.querySelector('.contact h2').getBoundingClientRect(), sub = document.querySelector('.contact .sub').getBoundingClientRect(); place[0] = title.right - box.left - r * 1.05; place[1] = w < 641 ? title.bottom - box.top - r * 0.75 : sub.top - box.top + r * 0.42; };
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); w = view.clientWidth; h = view.clientHeight; view.width = w * dpr; view.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); r = w < 641 ? 40 : w < 961 ? 62 : Math.min(98, w * 0.068); settle(); };
  const draw = () => {
    c.clearRect(0, 0, w, h); if (!b) return; const [, ground] = rest(), up = Math.max(0, ground - b.y);
    c.fillStyle = `rgb(3 40 24 / ${0.42 / (1 + up / 160)})`; c.beginPath(); c.ellipse(b.x + up * 0.12, ground + r * 0.6, r * (0.95 + up / 900), r * 0.2, 0, 0, 7); c.fill();
    for (const p of bits) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.shade; c.fillRect(-p.r, -p.r * 0.35, p.r * 2, p.r * 0.7); c.restore(); }
    drawBall(c, b.x, b.y, r, b.a, b.spin);
    if (performance.now() < until) { c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 ${w < 641 ? 17 : 22}px "Hanken Grotesk", sans-serif`; if (w < 641) c.fillText(shown < 2 ? 'Again!' : `${shown} in a row`, Math.min(w - 64, place[0]), place[1] - r * 1.1); else { c.textAlign = 'right'; c.fillText(shown < 2 ? 'Again!' : `${shown} in a row`, place[0] - r * 1.5, place[1] + r * 0.5); } }
  };
  // keep it off the ground: every tap in the air adds one
  let run = 0, shown = 0, until = 0; const section = view.parentElement;
  const over = (e) => { if (!b) return false; const q = view.getBoundingClientRect(); return Math.hypot(e.clientX - q.left - b.x, e.clientY - q.top - b.y) < r * 1.25; };
  section.addEventListener('pointermove', (e) => { section.style.cursor = !calm && over(e) ? 'pointer' : ''; });
  section.addEventListener('mousedown', (e) => { if (over(e)) e.preventDefault(); });
  section.addEventListener('pointerdown', (e) => {
    if (calm || !over(e) || e.target.closest('a, button')) return; const q = view.getBoundingClientRect(); run++; shown = run; until = performance.now() + 2600; b.vy = -Math.min(18.5, Math.sqrt(h) * 0.62); b.vx = clampX((b.x - (e.clientX - q.left)) * 0.06); b.va = (Math.random() - 0.5) * 0.24; b.vs = 0.12; if (b.x < r * 2) b.vx = 2; if (b.x > w - r * 1.4) b.vx = -2; dispatchEvent(new CustomEvent('secret', { detail: 'juggle' })); go();
  });
  const clampX = (v) => Math.max(-3, Math.min(3, v));

  let last = 0; const frame = (now) => {
    const f = Math.min(3, (now - last) / 16.7); last = now; const [x, ground] = rest();
    b.vy += 0.62 * f; b.x += b.vx * f; b.y += b.vy * f; b.a += b.va * f; b.spin += b.vs * f;
    if (b.y > ground && b.vy > 0) { if (run) { until = now + 2600; run = 0; } b.y = ground; b.vy *= -0.5; b.vx = (x - b.x) * 0.035; b.va *= -0.55; b.vs *= 0.6; if (b.vy > -1.6) { b.vy = 0; b.vx = (x - b.x) * 0.09; b.va = (Math.round((b.a + 0.38) / Math.PI) * Math.PI - 0.38 - b.a) * 0.12; b.vs *= 0.9; } }
    for (const p of bits) { p.x += p.vx * f; p.y += p.vy * f; p.vy += 0.16 * f; p.vx *= 0.985; p.a += p.va * f; } bits = bits.filter((p) => p.y < h + 20);
    draw(); if (bits.length || now < until + 60 || Math.abs(b.vy) > 0.7 || b.y < ground - 1 || Math.abs(b.va) > 0.002 || Math.abs(b.x - x) > 1) requestAnimationFrame(frame); else going = false;
  };
  const go = () => { if (!going) { going = true; last = performance.now(); requestAnimationFrame(frame); } };
  const drop = () => { size(); const [x, ground] = rest(); if (calm) { b = { x, y: ground, a: -0.38, spin: 0.9 }; draw(); return; } b = { x: x - w * 0.12, y: -r * 2, vx: w * 0.0022, vy: 3, a: -2.4, va: 0.075, spin: 0.9, vs: 0.05 }; go(); };
  addEventListener('celebrate', () => {
    if (!b || calm) return; b.vy = -Math.min(24, Math.sqrt(h) * 0.86); b.vx = 0; b.va = 0.2; b.vs = 0.16;
    for (let i = 0; i < 90; i++) { const a = -Math.PI * (0.12 + Math.random() * 0.76), v = 4 + Math.random() * 11; bits.push({ x: b.x, y: b.y, vx: Math.cos(a) * v - 2, vy: Math.sin(a) * v, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, r: 4 + Math.random() * 5, shade: ['#ffffff', '#ffd257', '#e63a50', '#c4162f'][i % 4] }); } go();
  });
  addEventListener('resize', () => { if (!b) return; size(); const [x, y] = rest(); if (!going) { b.x = x; b.y = y; draw(); } });
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { drop(); o.disconnect(); } }, { threshold: 0.3 }).observe(view.parentElement);
}
