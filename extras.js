// Visit counter. Empty means nothing is loaded or counted.
// To switch it on, sign up at goatcounter.com and put your code here, for example 'hank-wang'.
{
  const CODE = 'hank-wang-nz';
  if (CODE) {
    const s = document.createElement('script');
    s.async = true; s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`; s.src = 'https://gc.zgo.at/count.js';
    document.head.append(s);
  }
}

// Demos open over the page. Without this script the same links open them as ordinary pages.
{
  const box = document.getElementById('demo'), frame = box.querySelector('iframe'), title = box.querySelector('h2'), full = box.querySelector('a');
  document.querySelectorAll('[data-demo]').forEach((link) => link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !box.showModal) return;
    e.preventDefault();
    title.textContent = link.closest('.project').querySelector('h3').textContent;
    full.href = link.href; frame.title = title.textContent + ' demo'; frame.src = link.href;
    box.showModal(); document.documentElement.classList.add('held');
  }));
  box.querySelector('button').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { frame.src = 'about:blank'; document.documentElement.classList.remove('held'); });
}

// Christmas study: the chart reads its numbers from the table under it.
{
  const plot = document.getElementById('plot'), svg = plot.querySelector('svg'), tip = plot.querySelector('.tip');
  const rows = [...document.querySelectorAll('#study-table tbody tr')].map((tr) => [...tr.cells].map((c) => parseFloat(c.textContent.replace(/[,%]/g, ''))));
  const LINES = [{ col: 5, cls: 'food', name: 'Food and liquor' }, { col: 4, cls: 'wear', name: 'Clothing and footwear' }, { col: 3, cls: 'dur', name: 'Durables' }];
  const LOW = 38, HIGH = 48, first = rows[0][0], last = rows.at(-1)[0];
  const make = (name, attrs, text) => { const el = document.createElementNS('http://www.w3.org/2000/svg', name); for (const k in attrs) el.setAttribute(k, attrs[k]); if (text != null) el.textContent = text; return el; };
  let w = 0, h = 0, left = 44, right = 0, tight = false, X, Y, held = -1, cross, dots = [];

  const draw = () => {
    w = plot.clientWidth; tight = w < 560; plot.classList.toggle('tight', tight); h = tight ? 320 : 400; right = tight ? 16 : 176;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px'; svg.replaceChildren();
    const top = 14, foot = h - 34;
    X = (year) => left + (year - first) / (last - first) * (w - left - right); Y = (v) => foot - (v - LOW) / (HIGH - LOW) * (foot - top);
    // the durables range of the first 15 years
    const early = rows.filter((r) => r[0] < 2017).map((r) => r[3]), hi = Math.max(...early), lo = Math.min(...early);
    svg.append(make('rect', { class: 'range', x: left, y: Y(hi), width: w - left - right, height: Y(lo) - Y(hi) }));
    for (let v = LOW; v <= HIGH; v += 2) { svg.append(make('line', { class: 'rule', x1: left, x2: w - right, y1: Y(v), y2: Y(v) }), make('text', { x: left - 10, y: Y(v) + 5, 'text-anchor': 'end' }, v + '%')); }
    for (const year of tight ? [2002, 2009, 2017, 2025] : [2002, 2005, 2009, 2013, 2017, 2021, 2025]) svg.append(make('text', { x: X(year), y: h - 8, 'text-anchor': year === last && tight ? 'end' : 'middle' }, year));
    svg.append(make('text', { class: 'mark', x: w - right, y: Y(LOW) - 8, 'text-anchor': 'end' }, 'Shaded: durables, 2002 to 2016'));
    cross = make('line', { class: 'cross', y1: top, y2: foot }); svg.append(cross); dots = [];
    for (const line of LINES) {
      svg.append(make('path', { class: 'line ' + line.cls, pathLength: 1, d: 'M' + rows.map((r) => `${X(r[0]).toFixed(1)} ${Y(r[line.col]).toFixed(1)}`).join('L') }));
      const end = rows.at(-1)[line.col], dot = make('circle', { class: 'dot ' + line.cls, r: line.cls === 'dur' ? 6 : 4.5, cx: X(last), cy: Y(end) }); svg.append(dot); dots.push(dot);
      if (!tight) { const label = make('text', { class: 'name', x: X(last) + 14, y: Y(end) + 5 }); label.append(make('tspan', { class: 'num' }, end.toFixed(1) + '% '), make('tspan', {}, line.name === 'Clothing and footwear' ? 'Clothing' : line.name)); svg.append(label); }
    }
    // Phones get a readout under the chart in place of end labels and a floating box.
    if (held > -1 || tight) point(held > -1 ? held : rows.length - 1);
  };
  const point = (i) => {
    held = i; const r = rows[i], x = X(r[0]);
    cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.classList.add('on');
    LINES.forEach((line, k) => { dots[k].setAttribute('cx', x); dots[k].setAttribute('cy', Y(r[line.col])); });
    const head = document.createElement('b'); head.textContent = r[0]; tip.replaceChildren(head);
    for (const line of LINES) { const p = document.createElement('span'), key = document.createElement('i'), n = document.createElement('strong'); key.className = line.cls; n.textContent = r[line.col].toFixed(1) + '%'; p.append(key, n, ' ' + line.name); tip.append(p); }
    const money = document.createElement('small'); money.textContent = `Durables: $${Math.round(r[1]).toLocaleString('en-NZ')}m in Nov, $${Math.round(r[2]).toLocaleString('en-NZ')}m in Dec`; tip.append(money);
    tip.hidden = false; tip.style.left = tight ? '' : Math.max(0, Math.min(w - tip.offsetWidth, x > w * 0.5 ? x - tip.offsetWidth - 14 : x + 14)) + 'px';
  };
  const rest = () => { held = -1; tip.hidden = true; draw(); };
  svg.addEventListener('pointermove', (e) => point(Math.max(0, Math.min(rows.length - 1, Math.round((e.clientX - svg.getBoundingClientRect().left - left) / (w - left - right) * (last - first))))));
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') rest(); });
  svg.addEventListener('keydown', (e) => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!step) return; e.preventDefault(); point(Math.max(0, Math.min(rows.length - 1, (held < 0 ? rows.length : held) + step))); });
  svg.addEventListener('blur', () => { if (held > -1) rest(); });
  new ResizeObserver(() => { if (plot.clientWidth !== w) rest(); }).observe(plot);
  new IntersectionObserver((l, o) => l.forEach((e) => { if (e.isIntersecting) { plot.classList.add('in'); o.disconnect(); } }), { threshold: 0.35 }).observe(plot);
}
