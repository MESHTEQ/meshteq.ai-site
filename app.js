/* The example chart and the five step buttons. All words are read from index.html. */
(() => {
  const levels = document.querySelector('.levels');
  if (!levels) return;
  const steps = [...levels.querySelectorAll('.step')];
  const svg = levels.querySelector('#chart');
  const say = levels.querySelector('#say');
  const words = svg.dataset;
  const hours = words.hours.split(' ');
  let current = Math.max(0, steps.findIndex(b => b.getAttribute('aria-pressed') === 'true'));

  // Invented example: cold room temperature, by minutes from the start of the chart.
  const temp = m => m < 125
    ? 4 + .28 * Math.sin(m / 9) + .12 * Math.sin(m / 3.1)
    : 4 + (m - 125) * .0533 + .1 * Math.sin(m / 3.1);

  function draw() {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    const l = 34, r = 10, t = 16, b = 30;
    const x = m => +(l + (W - l - r) * m / 240).toFixed(1);
    const y = v => +(H - b - (H - t - b) * (v - 2) / 8).toFixed(1);
    const path = (from, to) => {
      let d = '';
      for (let m = from; m <= to; m += 2) d += (d ? 'L' : 'M') + x(m) + ' ' + y(temp(m));
      return d;
    };
    const text = (X, Y, s, cls, anchor = 'start') => `<text class="${cls}" x="${X}" y="${Y}" text-anchor="${anchor}">${s}</text>`;
    const line = (cls, d) => `<path class="${cls}" d="${d}"/>`;
    const dot = (cls, X, Y, radius) => `<circle class="${cls}" cx="${X}" cy="${Y}" r="${radius}"/>`;

    let o = '';
    for (const v of [2, 4, 6, 8, 10]) o += line('grid', `M${l} ${y(v)}H${W - r}`) + text(l - 8, y(v) + 5, v, 'axis', 'end');
    hours.forEach((h, i) => {
      if (W > 430 || i % 2 === 0) o += text(x(i * 60), H - 7, h, 'axis', i === 4 ? 'end' : i ? 'middle' : 'start');
    });
    o += line('limit', `M${l} ${y(8)}H${W - r}`) + text(l + 6, y(8) - 8, words.limit, 'limit-text');
    if (current >= 2) o += line('event', `M${x(120)} ${t}V${H - b}`) + text(x(120) - 8, y(6.6), words.door, 'event-text', 'end');
    if (current >= 1) o += line('normal', `M${l} ${y(4.6)}H${W - r}V${y(3.4)}H${l}Z`) + text(l + 6, y(2.6), words.normal, 'normal-text');
    const now = current === 0 ? 112 : 170;
    o += line('trace', path(0, now));
    if (current >= 1) o += line('unusual', path(140, 170)) + dot('unusual-dot', x(170), y(temp(170)), 8) + text(x(176), y(temp(170)) + 18, words.unusual, 'unusual-text');
    else o += dot('now-dot', x(now), y(temp(now)), 7) + text(x(now) + 12, y(4) - 14, words.now, 'label-text');
    if (current >= 3) o += line('forecast', `M${x(172)} ${y(temp(172))}L${x(220)} ${y(9)}`) + dot('forecast-dot', x(200), y(8), 8) + text(x(200) - 10, y(8) - 12, words.eta, 'label-text', 'end');
    if (current >= 4) {
      const w = Math.min(190, W - r - x(124));
      o += `<rect class="action" x="${W - r - w}" y="${y(3.9)}" width="${w}" height="36" rx="9"/>` + text(W - r - w / 2, y(3.9) + 23, words.action, 'action-text', 'middle');
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = o;
  }

  function choose(index) {
    current = index;
    steps.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    say.textContent = steps[index].parentElement.querySelector('.step-say').textContent;
    draw();
  }

  levels.classList.add('is-live');
  steps.forEach((button, i) => {
    button.disabled = false;
    button.addEventListener('click', () => choose(i));
  });
  new ResizeObserver(draw).observe(svg);
  draw();
})();
