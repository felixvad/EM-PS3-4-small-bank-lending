/* Small Bank Lending Replication Lab: interactive charts and quiz */
(() => {
const D = window.DATA, C = window.COUNTIES;
const CL = D.classes, byKey = Object.fromEntries(CL.map(c => [c.key, c]));
const state = { decline: 20, method: 'OLS', sample: 'all', bins: 5, ci: true,
  shareFocus: null, binOn: new Set(['small', 'shadow', 'fintech']) };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = ms => reduce ? 0 : ms;
const ease = d3.easeCubicOut;

/* ---------- helpers ---------- */
const minus = s => s.replace(/-/g, '−');
const f = (v, d = 1) => minus(v.toFixed(d));
const fs = (v, d = 1) => { const r = +Math.abs(v).toFixed(d); return (r === 0 ? '' : v > 0 ? '+' : '\u2212') + r.toFixed(d); };
const stars = p => p < .01 ? '***' : p < .05 ? '**' : p < .1 ? '*' : '';
const tip = document.getElementById('tip');
function showTip(html, ev) {
  tip.innerHTML = html; tip.style.opacity = 1;
  const r = tip.getBoundingClientRect();
  let x = ev.clientX + 14, y = ev.clientY + 14;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
  if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 14;
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
const hideTip = () => { tip.style.opacity = 0; };
const coefOf = (k, m = state.method) => m === 'OLS' ? D.reg[k].ols : D.reg[k].iv;
const seOf = (k, m = state.method) => m === 'OLS' ? D.reg[k].olsSe : D.reg[k].ivSe;
const width = el => Math.max(280, el.clientWidth);

function seg(id, key, onChange) {
  const el = document.getElementById(id);
  const pill = document.createElement('div'); pill.className = 'pill'; el.prepend(pill);
  const place = () => {
    const b = el.querySelector('[aria-checked=true]');
    pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; pill.style.top = b.offsetTop + 'px'; pill.style.height = b.offsetHeight + 'px';
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    el.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
    place();
    const v = b.dataset.v; state[key] = isNaN(+v) ? v : +v; onChange();
  });
  requestAnimationFrame(place); addEventListener('resize', place);
  document.fonts && document.fonts.ready.then(place);
}

/* ---------- 1. national shares ---------- */
const shareColor = k => k === 'big4' ? D.big4Color : byKey[k].color;
function drawShares() {
  const el = document.getElementById('chart-shares'); el.innerHTML = '';
  const W = width(el), H = 300, m = { t: 10, r: 112, b: 26, l: 30 };
  const x = d3.scaleLinear().domain([2008, 2015]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, 40]).range([H - m.b, m.t]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`)
    .call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`)
    .call(d3.axisBottom(x).tickValues(W < 480 ? [2008, 2010, 2012, 2015] : d3.range(2008, 2016)).tickFormat(d3.format('d')).tickSizeOuter(0));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`)
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => d + '%').tickSize(0)).select('.domain').remove();
  const line = d3.line().x((d, i) => x(D.shares.years[i])).y(d => y(d)).curve(d3.curveMonotoneX);
  const S = D.shares.series;
  const g = svg.selectAll('.ln').data(S).join('g').attr('class', 'ln');
  g.append('path').attr('d', d => line(d.v)).attr('fill', 'none')
    .attr('stroke', d => shareColor(d.key))
    .attr('stroke-width', d => ['big4', 'small'].includes(d.key) ? 2.6 : 1.6)
    .each(function () { const L = this.getTotalLength(); this.style.strokeDasharray = `${L} ${L}`; this.style.strokeDashoffset = L; });
  const labelled = ['big4', 'small', 'shadow', 'fintech'];
  const labY = {}; let prev = -Infinity;
  S.filter(d => labelled.includes(d.key)).sort((a, b) => b.v[7] - a.v[7]).forEach(d => { let p = y(d.v[7]) + 4; if (p < prev + 14) p = prev + 14; labY[d.key] = prev = p; });
  g.filter(d => labelled.includes(d.key)).append('text')
    .attr('x', W - m.r + 6).attr('y', d => labY[d.key])
    .attr('font-size', 11.5).attr('font-weight', d => ['big4', 'small'].includes(d.key) ? 650 : 500)
    .attr('fill', d => shareColor(d.key)).text(d => `${d.name} ${Math.round(d.v[7])}%`).style('opacity', 0);
  const rule = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', '#94A3B8').attr('stroke-dasharray', '2 3').style('opacity', 0);
  const dots = svg.append('g');
  svg.append('rect').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b).attr('fill', 'transparent')
    .on('mousemove', ev => {
      const i = Math.round(x.invert(d3.pointer(ev)[0])) - 2008; if (i < 0 || i > 7) return;
      rule.attr('x1', x(2008 + i)).attr('x2', x(2008 + i)).style('opacity', 1);
      dots.selectAll('circle').data(S).join('circle').attr('r', 3.5).attr('cx', x(2008 + i)).attr('cy', d => y(d.v[i]))
        .attr('fill', d => shareColor(d.key)).attr('stroke', '#fff').attr('stroke-width', 1.5)
        .style('opacity', d => !state.shareFocus || state.shareFocus === d.key ? 1 : .2);
      const rows = [...S].sort((a, b) => b.v[i] - a.v[i]).map(d =>
        `<div class="row"><span><i style="background:${shareColor(d.key)}"></i>${d.name}</span><b>${d.v[i].toFixed(1)}%</b></div>`).join('');
      showTip(`<b>${2008 + i}</b>${rows}`, ev);
    })
    .on('mouseleave', () => { rule.style('opacity', 0); dots.selectAll('*').remove(); hideTip(); });
  el._play = () => {
    g.select('path').transition().duration(T(1400)).delay((d, i) => i * 90).ease(d3.easeCubicInOut).style('stroke-dashoffset', 0);
    g.select('text').transition().delay(T(1300)).duration(T(400)).style('opacity', 1);
  };
  el._focus = () => g.transition().duration(T(300)).style('opacity', d => !state.shareFocus || state.shareFocus === d.key ? 1 : .15);
  if (el._played) { g.select('path').style('stroke-dashoffset', 0); g.select('text').style('opacity', 1); el._focus(); }
}
function shareChips() {
  const box = d3.select('#share-chips');
  box.selectAll('button').data(D.shares.series).join('button').attr('class', 'chip')
    .style('--c', d => shareColor(d.key)).html(d => `<i></i>${d.name}`)
    .on('click', (ev, d) => {
      state.shareFocus = state.shareFocus === d.key ? null : d.key;
      box.selectAll('button').classed('off', e => state.shareFocus && state.shareFocus !== e.key);
      document.getElementById('chart-shares')._focus();
    });
}

/* ---------- 2. main bar chart ---------- */
let bars;
function drawBars() {
  const el = document.getElementById('chart-bars'); el.innerHTML = '';
  const W = width(el), rowH = 34, m = { t: 22, r: 50, b: 22, l: 116 };
  const rows = [{ key: 'big4', name: 'Big4' }, ...CL];
  const H = m.t + m.b + rows.length * rowH;
  const x = d3.scaleLinear().domain([-42, 44]).range([m.l, W - m.r]);
  const y = d3.scaleBand().domain(rows.map(r => r.key)).range([m.t, H - m.b]).padding(.28);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(0,${H - m.b})`)
    .call(d3.axisBottom(x).tickValues([-40, -20, 0, 20, 40]).tickSize(-(H - m.t - m.b)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`)
    .call(d3.axisBottom(x).tickValues([-40, -20, 0, 20, 40]).tickFormat(d => fs(d, 0)).tickSize(0)).select('.domain').remove();
  svg.append('text').attr('x', x(-2)).attr('y', 12).attr('text-anchor', 'end').attr('font-size', 11).attr('fill', D.big4Color).text('← lending lost');
  svg.append('text').attr('x', x(2)).attr('y', 12).attr('font-size', 11).attr('fill', '#0028A5').text('lending added →');
  svg.append('line').attr('class', 'zero').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t - 4).attr('y2', H - m.b);
  svg.append('line').attr('x1', 8).attr('x2', W - 8).attr('y1', y('small') - 7).attr('y2', y('small') - 7).attr('stroke', '#E2E8F0');
  const g = svg.selectAll('.row').data(rows).join('g').attr('class', 'row');
  g.append('text').attr('x', 8).attr('y', d => y(d.key) + y.bandwidth() / 2 + 4).attr('font-size', 12.5)
    .attr('font-weight', d => ['big4', 'small'].includes(d.key) ? 650 : 450).attr('fill', '#334155').text(d => d.name);
  g.append('rect').attr('class', 'bar').attr('y', d => y(d.key)).attr('height', y.bandwidth()).attr('rx', 3)
    .attr('fill', d => d.key === 'big4' ? D.big4Color : byKey[d.key].color).attr('x', x(0)).attr('width', 0);
  g.filter(d => d.key !== 'big4').append('line').attr('class', 'ci').attr('stroke', '#0F172A').attr('stroke-width', 1.2)
    .attr('y1', d => y(d.key) + y.bandwidth() / 2).attr('y2', d => y(d.key) + y.bandwidth() / 2).attr('x1', x(0)).attr('x2', x(0));
  g.append('text').attr('class', 'val').attr('y', d => y(d.key) + y.bandwidth() / 2 + 4).attr('font-size', 12).attr('font-weight', 600)
    .attr('fill', '#0F172A').attr('x', x(0));
  g.on('mousemove', (ev, d) => {
    if (d.key === 'big4') return showTip(`<b>Big4</b><br>Lending falls by ${state.decline} pp of the 2008 county market (your choice).`, ev);
    const b = coefOf(d.key), se = seOf(d.key), v = -state.decline * b;
    showTip(`<b>${d.name}</b> · ${state.method}<br>Coefficient ${f(b, 3)} (SE ${se.toFixed(3)})<br>Response ${fs(v)} pp<br>95% CI [${fs(-state.decline * (b + 1.96 * se))}, ${fs(-state.decline * (b - 1.96 * se))}]`, ev);
  }).on('mouseleave', hideTip);
  bars = { x, g, svg };
  updateBars(0);
}
function updateBars(dur = 250) {
  if (!bars) return;
  const { x, g } = bars, dcl = state.decline;
  const val = d => d.key === 'big4' ? -dcl : -dcl * coefOf(d.key);
  const t = g.transition().duration(T(dur)).ease(ease);
  t.select('.bar').attr('x', d => x(Math.min(0, val(d)))).attr('width', d => Math.abs(x(val(d)) - x(0)));
  t.select('.ci').attr('x1', d => x(-dcl * (coefOf(d.key) + 1.96 * seOf(d.key))))
    .attr('x2', d => x(-dcl * (coefOf(d.key) - 1.96 * seOf(d.key)))).style('opacity', dcl ? 1 : 0);
  t.select('.val').attr('x', d => {
    const v = val(d);
    if (d.key === 'big4') return x(v) - 6;
    const hi = -dcl * (coefOf(d.key) - 1.96 * seOf(d.key));
    return x(Math.max(v, hi, 0)) + 6;
  }).attr('text-anchor', d => d.key === 'big4' ? 'end' : 'start')
    .tween('text', function (d) {
      const node = this, i = d3.interpolate(node._v ?? 0, val(d));
      node._v = val(d);
      return t => { node.textContent = fs(i(t)); };
    });
  const b = coefOf('small'), v = -dcl * b;
  document.getElementById('formula').innerHTML =
    `Small banks: <span class="b4">(${f(-dcl, 0)} pp)</span> <span class="co">×</span> <span class="co">(${f(b, 3)})</span> <span class="co">=</span> <span class="re">${fs(v)} pp</span>` +
    `<span class="co">. Negative times negative is positive: small banks grow where the Big4 retreat.</span>`;
}

/* ---------- 3. waffle ---------- */
function per100(m) {
  const raw = CL.map(c => Math.max(0, -100 * coefOf(c.key, m)));
  const total = Math.round(raw.reduce((a, b) => a + b, 0));
  const fl = raw.map(Math.floor); let rest = total - fl.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest-- > 0) fl[i]++; });
  return { counts: fl, raw, total };
}
let waffle;
function drawWaffle() {
  const el = document.getElementById('chart-waffle'); el.innerHTML = '';
  // 10 x 10 grid = the 100 lost loans; a 4-column dashed annex holds over-replacement
  const W = width(el), gap = 3, annexGap = 14, s = Math.min(24, Math.floor((W - annexGap - 13 * gap - 4) / 14));
  const gw = 10 * s + 9 * gap, ax0 = gw + annexGap, aw = 4 * s + 3 * gap;
  const H = 10 * s + 9 * gap + 34;
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${ax0 + aw + 2} ${H}`).style('max-width', (ax0 + aw + 2) + 'px');
  const cells = d3.range(140).map(i => i < 100
    ? { i, extra: false, cx: (i % 10) * (s + gap), cy: Math.floor(i / 10) * (s + gap) }
    : { i, extra: true, cx: ax0 + Math.floor((i - 100) / 10) * (s + gap), cy: ((i - 100) % 10) * (s + gap) });
  const gh = 10 * s + 9 * gap;
  svg.append('rect').attr('x', ax0 - 5).attr('y', -5).attr('width', aw + 10).attr('height', gh + 10).attr('rx', 5)
    .attr('fill', 'none').attr('stroke', '#CBD5E1').attr('stroke-dasharray', '3 3');
  svg.append('text').attr('x', gw / 2).attr('y', gh + 20).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#334155').text('100 lost Big4 loans');
  svg.append('text').attr('x', ax0 + aw / 2).attr('y', gh + 20).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#64748B').text('beyond 100');
  const over = svg.append('text').attr('x', ax0 + aw / 2).attr('y', gh + 33).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-weight', 650).attr('fill', D.big4Color).style('opacity', 0);
  const rects = svg.selectAll('rect.c').data(cells).join('rect').attr('class', 'c').attr('x', d => d.cx).attr('y', d => d.cy)
    .attr('width', s).attr('height', s).attr('rx', 2.5);
  waffle = { rects, over, s };
  updateWaffle(0);
}
function updateWaffle(dur = 600) {
  if (!waffle) return;
  const { counts, total } = per100(state.method);
  const owner = []; CL.forEach((c, k) => { for (let j = 0; j < counts[k]; j++) owner.push(c.key); });
  waffle.rects.each(d => { d.own = owner[d.i] || null; });
  waffle.rects.transition().duration(T(dur)).delay(d => T(dur ? d.i * 5 : 0))
    .attr('fill', d => d.own ? byKey[d.own].color : d.extra ? '#FAFBFC' : '#F1F5F9')
    .attr('stroke', d => d.own && d.extra ? D.big4Color : d.extra ? '#F1F5F9' : '#E2E8F0')
    .attr('stroke-width', d => d.own && d.extra ? 1.5 : 1)
    .attr('stroke-dasharray', d => d.own && d.extra ? '2 1.5' : null);
  waffle.rects.on('mousemove', (ev, d) => d.own ? showTip(`<b>${byKey[d.own].name}</b>${d.extra ? '<br>beyond the 100 lost loans' : ''}`, ev)
    : !d.extra ? showTip('<b>Not replaced</b><br>no other lender stepped in', ev) : null).on('mouseleave', hideTip);
  waffle.over.text(total > 100 ? `+${total - 100} more than lost` : '')
    .transition().delay(T(total > 100 ? 700 : 0)).duration(T(300)).style('opacity', total > 100 ? 1 : 0);
  const { raw } = per100(state.method);
  const leg = CL.map((c, k) => `<div><i style="background:${c.color}"></i>${c.name}<b>${raw[k].toFixed(1)}</b></div>`).join('') +
    `<div><i style="background:#F1F5F9;border:1px solid #E2E8F0"></i>Not replaced<b>${Math.max(0, 100 - total)}</b></div>`;
  document.getElementById('waffle-legend').innerHTML = leg;
  document.getElementById('method-note').textContent = state.method === 'OLS'
    ? 'OLS: other lenders together replace about 88 of every 100 lost Big4 loans. Small banks account for three quarters of that. The bars show estimated average responses, not predictions for a specific county.'
    : 'IV: every lender type responds more strongly. Together they make 136 loans for every 100 the Big4 dropped, which is more than were lost. Chapter 4 explains why we doubt this number.';
}

/* ---------- 4. binned scatter (raw data) ---------- */
const COLS = C.cols;   // big4, small, shadow, fintech, large, interm, cu
function subset() {
  const idx = d3.range(C.g.length).filter(i => {
    switch (state.sample) {
      case 'incLow': return !C.incHigh[i]; case 'incHigh': return C.incHigh[i];
      case 'spLow': return !C.spHigh[i]; case 'spHigh': return C.spHigh[i]; default: return true;
    }
  });
  return idx.map(i => C.g[i]);
}
function binned(rows, k) {
  const sorted = rows.slice().sort((a, b) => a[0] - b[0]), n = sorted.length, out = [];
  for (let b = 0; b < k; b++) {
    const part = sorted.slice(Math.floor(b * n / k), Math.floor((b + 1) * n / k));
    out.push(COLS.map((_, j) => d3.mean(part, r => r[j])).concat(part.length));
  }
  return out;
}
let bins;
function drawBins() {
  const el = document.getElementById('chart-bins'); el.innerHTML = '';
  const W = width(el), narrow = W < 560, H = narrow ? 280 : 320, m = { t: 22, r: narrow ? 84 : 110, b: 40, l: 36 };
  let xs = [], ys = [];
  const keep = state.sample, kb = state.bins;
  ['all', 'incLow', 'incHigh', 'spLow', 'spHigh'].forEach(sm => [5, 10].forEach(k => {
    state.sample = sm; binned(subset(), k).forEach(b => { xs.push(b[0]); ys.push(...b.slice(1, 7)); });
  }));
  state.sample = keep; state.bins = kb;
  const x = d3.scaleLinear().domain([Math.floor(d3.min(xs) / 5) * 5, Math.ceil(d3.max(xs) / 5) * 5]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([Math.floor(d3.min(ys) / 5) * 5, Math.ceil(d3.max(ys) / 5) * 5]).range([H - m.b, m.t]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSize(-(W - m.l - m.r)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(narrow ? 4 : 8).tickFormat(d => f(d, 0)).tickSizeOuter(0));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(d => fs(d, 0)).tickSize(0)).select('.domain').remove();
  svg.append('line').attr('class', 'zero').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(0)).attr('y2', y(0));
  svg.append('text').attr('x', m.l).attr('y', H - 6).attr('font-size', 11).attr('fill', D.big4Color).attr('font-weight', 600).text('← bigger Big4 retreat');
  svg.append('text').attr('x', W - m.r).attr('y', H - 6).attr('text-anchor', 'end').attr('font-size', 11).attr('fill', '#64748B').text(narrow ? 'Big4 growth (pp)' : 'Big4 growth 2008–15 (pp), group average');
  svg.append('text').attr('x', m.l + 4).attr('y', m.t - 8).attr('font-size', 11).attr('fill', '#64748B').text('Growth of other lenders (pp)');
  const layer = svg.append('g');
  bins = { x, y, svg, layer, W, m, k: null };
  updateBins();
}
function updateBins() {
  if (!bins) return;
  const { x, y, layer, W, m } = bins;
  const rows = subset(), B = binned(rows, state.bins);
  const series = CL.filter(c => state.binOn.has(c.key)).map(c => {
    const j = COLS.indexOf(c.key);
    return { c, pts: B.map(b => ({ x: b[0], y: b[j], n: b[7] })) };
  });
  const line = d3.line().x(d => x(d.x)).y(d => y(d.y)).curve(d3.curveMonotoneX);
  const rebuild = bins.k !== state.bins; bins.k = state.bins;
  const g = layer.selectAll('g.s').data(series, d => d.c.key).join(
    enter => { const e = enter.append('g').attr('class', 's').style('opacity', 0); e.append('path').attr('fill', 'none').attr('stroke-width', 2); e.append('text').attr('font-size', 11.5).attr('font-weight', 600); return e; },
    upd => upd, exit => exit.transition().duration(T(250)).style('opacity', 0).remove());
  g.transition().duration(T(350)).style('opacity', 1);
  g.select('path').attr('stroke', d => d.c.color).transition().duration(T(rebuild ? 0 : 600)).ease(ease).attr('d', d => line(d.pts));
  g.select('text').attr('fill', d => d.c.color).attr('x', W - m.r + 8).text(d => d.c.name);
  g.each(function (d) {
    const dots = d3.select(this).selectAll('circle').data(d.pts, (p, i) => i);
    dots.join(en => en.append('circle').attr('r', 0).attr('cx', p => x(p.x)).attr('cy', p => y(p.y)))
      .attr('fill', d.c.color).attr('stroke', '#fff').attr('stroke-width', 1.5)
      .on('mousemove', (ev, p) => showTip(`<b>${d.c.name}</b><br>Group of ${p.n} counties<br>Big4 growth ${fs(p.x)} pp<br>${d.c.short} growth ${fs(p.y)} pp`, ev))
      .on('mouseleave', hideTip)
      .transition().duration(T(600)).ease(ease).attr('r', state.bins === 5 ? 4.5 : 3.5).attr('cx', p => x(p.x)).attr('cy', p => y(p.y));
  });
  // simple collision fix for end labels
  const labs = g.select('text').nodes().map(n => ({ n, y: +d3.select(n).datum().pts.slice(-1)[0].y }));
  labs.sort((a, b) => b.y - a.y); let last = -Infinity;
  labs.forEach(l => { let py = y(l.y) + 4; if (py < last + 13) py = last + 13; last = py; d3.select(l.n).transition().duration(T(600)).attr('y', py); });
  const label = { all: 'all', incLow: 'low-income', incHigh: 'high-income', spLow: 'low-subprime', spHigh: 'high-subprime' }[state.sample];
  document.getElementById('bins-n').textContent = `Showing ${d3.format(',')(rows.length)} ${label} counties in ${state.bins} groups of about ${Math.round(rows.length / state.bins)}.`;
}
function binChips() {
  const box = d3.select('#bin-chips');
  box.selectAll('button').data(CL).join('button').attr('class', 'chip').style('--c', d => d.color)
    .classed('off', d => !state.binOn.has(d.key)).html(d => `<i></i>${d.name}`)
    .on('click', (ev, d) => {
      if (state.binOn.has(d.key)) { if (state.binOn.size > 1) state.binOn.delete(d.key); } else state.binOn.add(d.key);
      box.selectAll('button').classed('off', e => !state.binOn.has(e.key)); updateBins();
    });
}

/* ---------- 5. regression table ---------- */
function regTable() {
  const t = document.getElementById('reg-table');
  const head = `<thead><tr><th></th>${CL.map(c => `<th class="${c.key === 'small' ? 'hl' : ''}">${c.name}</th>`).join('')}</tr></thead>`;
  const cell = (c, s) => `<td class="${c.key === 'small' ? 'hl' : ''}">${s}</td>`;
  const R = k => D.reg[k];
  const block = (m, title) => {
    const isO = m === 'OLS';
    return `<tbody data-m="${m}">
      <tr class="grp"><td colspan="7">${title}</td></tr>
      <tr class="coef"><td>Big4 growth</td>${CL.map(c => cell(c, f(isO ? R(c.key).ols : R(c.key).iv, 3) + '<sup>' + stars(isO ? R(c.key).olsP : R(c.key).ivP) + '</sup>')).join('')}</tr>
      <tr class="se"><td></td>${CL.map(c => cell(c, '(' + (isO ? R(c.key).olsSe : R(c.key).ivSe).toFixed(3) + ')')).join('')}</tr>
      <tr class="paper ${isO ? '' : 'last'}"><td>Paper</td>${CL.map(c => cell(c, f(isO ? R(c.key).pOls : R(c.key).pIv, 3) + ' <span class="ok">✓</span>')).join('')}</tr>
      ${isO ? `<tr class="se last"><td>R²</td>${CL.map(c => cell(c, R(c.key).r2.toFixed(3))).join('')}</tr>` : ''}
    </tbody>`;
  };
  t.innerHTML = head + block('OLS', 'OLS (Table 4)') + block('IV', 'IV / 2SLS (Table 5A)') +
    `<tfoot><tr><td>Controls · State FE · N</td>${CL.map(c => cell(c, 'Yes · Yes · 2,983')).join('')}</tr></tfoot>`;
  updateTable();
}
function updateTable() {
  document.querySelectorAll('#reg-table tbody').forEach(tb => {
    const on = tb.dataset.m === state.method;
    tb.querySelectorAll('tr').forEach(tr => { tr.classList.toggle('sel', on && tr.classList.contains('coef')); tr.classList.toggle('dim', !on); });
  });
}

/* ---------- 6. total lending check ---------- */
function drawTotal() {
  const el = document.getElementById('chart-total'); el.innerHTML = '';
  const W = width(el), H = 190, m = { t: 30, r: 16, b: 34, l: 46 };
  const x = d3.scaleLinear().domain([-0.75, 0.45]).range([m.l, W - m.r]);
  const y = d3.scaleBand().domain(['OLS', 'IV']).range([m.t, H - m.b]).padding(.4);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  svg.append('rect').attr('x', m.l).attr('y', m.t - 18).attr('width', x(0) - m.l).attr('height', H - m.b - m.t + 18).attr('fill', '#FDF1ED');
  svg.append('text').attr('x', m.l + 6).attr('y', m.t - 6).attr('font-size', 11).attr('fill', '#9A3412').attr('font-weight', 600).text('more than 100% replaced');
  svg.append('text').attr('x', W - m.r - 4).attr('y', m.t - 6).attr('text-anchor', 'end').attr('font-size', 11).attr('fill', '#64748B').text('partly replaced');
  svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat(d => f(d, 1)).tickSizeOuter(0));
  svg.append('text').attr('x', x(0)).attr('y', H - 4).attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#334155').text('0 = full replacement');
  svg.append('line').attr('class', 'zero').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.t - 18).attr('y2', H - m.b);
  const g = svg.selectAll('.r').data(D.total).join('g').attr('class', 'r');
  g.append('text').attr('x', m.l - 8).attr('y', d => y(d.m) + y.bandwidth() / 2 + 4).attr('text-anchor', 'end').attr('font-size', 12.5).attr('font-weight', 600).attr('fill', '#334155').text(d => d.m);
  g.append('line').attr('class', 'w').attr('y1', d => y(d.m) + y.bandwidth() / 2).attr('y2', d => y(d.m) + y.bandwidth() / 2)
    .attr('x1', x(0)).attr('x2', x(0)).attr('stroke', d => d.m === 'IV' ? D.big4Color : '#0028A5').attr('stroke-width', 2);
  g.append('circle').attr('cy', d => y(d.m) + y.bandwidth() / 2).attr('cx', x(0)).attr('r', 6).attr('fill', d => d.m === 'IV' ? D.big4Color : '#0028A5').attr('stroke', '#fff').attr('stroke-width', 2);
  g.append('text').attr('class', 'lab').attr('y', d => y(d.m) + y.bandwidth() / 2 - 11).attr('x', d => x(d.b)).attr('text-anchor', 'middle').attr('font-size', 11.5).attr('font-weight', 600)
    .attr('fill', d => d.m === 'IV' ? D.big4Color : '#0028A5').attr('stroke', '#fff').attr('stroke-width', 4).attr('paint-order', 'stroke').style('opacity', 0)
    .text(d => `${f(d.b, 3)} (${d.se.toFixed(3)}) · others replace ${Math.round(-d.sum * 100)}%`);
  g.on('mousemove', (ev, d) => showTip(`<b>${d.m}</b><br>Total lending growth on Big4 growth: ${f(d.b, 3)} (SE ${d.se.toFixed(3)})<br>Sum of other lenders’ coefficients: ${f(d.sum, 2)}`, ev)).on('mouseleave', hideTip);
  el._play = () => {
    const t = g.transition().duration(T(900)).delay((d, i) => T(i * 250)).ease(ease);
    t.select('circle').attr('cx', d => x(d.b));
    t.select('.w').attr('x1', d => x(d.b - 1.96 * d.se)).attr('x2', d => x(d.b + 1.96 * d.se));
    t.select('.lab').style('opacity', 1);
  };
  if (el._played) el._play();
}

/* ---------- 7. extension chart ---------- */
let ext;
function person(sel, color) {
  sel.append('circle').attr('cx', 0).attr('cy', -15).attr('r', 4.2).attr('fill', color);
  sel.append('path').attr('d', 'M-6.5 0 v-4 a6.5 6.5 0 0 1 13 0 v4 z').attr('fill', color);
}
function drawExt() {
  const el = document.getElementById('chart-ext'); el.innerHTML = '';
  const W = width(el), H = 330, m = { t: 44, r: 10, b: 52, l: 40 };
  const panels = D.ext.filter(e => e.key !== 'hhi');
  const px = d3.scaleBand().domain(panels.map(p => p.key)).range([m.l, W - m.r]).paddingInner(.12);
  const y = d3.scaleLinear().domain([0, 42]).range([H - m.b, m.t]);
  const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  svg.append('g').attr('class', 'grid').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat(''));
  svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d => '+' + d).tickSize(0)).select('.domain').remove();
  svg.append('text').attr('x', 0).attr('y', 12).attr('font-size', 11).attr('fill', '#64748B').text('Small-bank lending added (pp of 2008 market)');
  const P = svg.selectAll('.panel').data(panels).join('g').attr('class', 'panel').attr('transform', d => `translate(${px(d.key)},0)`);
  const bw = px.bandwidth();
  const xb = d3.scaleBand().domain(['low', 'base', 'high']).range([bw * .08, bw * .92]).padding(.28);
  P.append('text').attr('x', bw / 2).attr('y', H - 10).attr('text-anchor', 'middle').attr('font-size', 13).attr('font-weight', 650).attr('fill', '#0F172A').text(d => d.name);
  P.append('text').attr('class', 'int').attr('x', bw / 2).attr('y', 30).attr('text-anchor', 'middle').attr('font-size', 11.5).attr('fill', '#64748B')
    .text(d => W < 560 ? `Δ slope ${fs(d.int, 3)} (p = ${d.intP.toFixed(3)})` : `Difference in slopes ${fs(d.int, 3)}, p = ${d.intP.toFixed(3)}`).attr('font-size', W < 560 ? 10 : 11.5);
  P.each(function (p) {
    const g = d3.select(this);
    const items = [
      { k: 'low', b: p.low, se: p.lowSe, lab: p.lowLabel, sl: p.lowLabel.split(' ')[0], vul: p.vulnerable === 'low' },
      { k: 'base', b: D.baseline, se: D.reg.small.olsSe, lab: 'All counties', sl: 'All', base: true },
      { k: 'high', b: p.high, se: p.highSe, lab: p.highLabel, sl: p.highLabel.split(' ')[0], vul: p.vulnerable === 'high' }];
    const it = g.selectAll('.b').data(items).join('g').attr('class', 'b');
    it.append('rect').attr('class', 'bar').attr('x', d => xb(d.k)).attr('width', xb.bandwidth()).attr('rx', 3)
      .attr('fill', d => d.base ? '#fff' : d.vul ? 'var(--vul)' : 'var(--nvul)')
      .attr('stroke', d => d.base ? '#334155' : 'none').attr('stroke-dasharray', d => d.base ? '4 3' : null).attr('stroke-width', 1.2)
      .attr('y', y(0)).attr('height', 0);
    it.append('line').attr('class', 'ci').attr('x1', d => xb(d.k) + xb.bandwidth() / 2).attr('x2', d => xb(d.k) + xb.bandwidth() / 2).attr('stroke', '#0F172A').attr('stroke-width', 1.2);
    it.append('text').attr('class', 'val').attr('x', d => xb(d.k) + xb.bandwidth() / 2).attr('text-anchor', 'middle').attr('font-size', W < 560 ? 10 : 12).attr('font-weight', 650);
    it.filter(d => !d.base).append('g').attr('class', 'person').each(function (d) { person(d3.select(this), d.vul ? 'var(--vul)' : 'var(--nvul)'); });
    it.append('text').attr('x', d => xb(d.k) + xb.bandwidth() / 2).attr('y', H - m.b + 16).attr('text-anchor', 'middle').attr('font-size', 11.5)
      .attr('fill', d => d.base ? '#64748B' : '#334155').text(d => W < 560 ? d.sl : d.lab);
    it.on('mousemove', (ev, d) => showTip(`<b>${d.lab}</b><br>Slope ${f(d.b, 3)} (SE ${d.se.toFixed(3)})<br>At a ${state.decline} pp retreat: ${fs(-state.decline * d.b)} pp${d.vul ? '<br>Economically weaker half' : ''}`, ev)).on('mouseleave', hideTip);
    const gap = g.append('g').attr('class', 'gap');
    gap.append('path').attr('fill', 'none').attr('stroke', '#0F172A').attr('stroke-width', 1);
    gap.append('text').attr('font-size', 11.5).attr('font-weight', 650).attr('fill', '#0F172A').attr('text-anchor', 'middle');
    g.node()._items = items;
  });
  ext = { P, y, xb, svg, narrow: W < 560 };
  updateExt(0);
}
function updateExt(dur = 250) {
  if (!ext) return;
  const { P, y, xb } = ext, dcl = state.decline, ci = state.ci;
  P.each(function () {
    const g = d3.select(this), t = g.transition().duration(T(dur)).ease(ease);
    const v = d => -dcl * d.b, hi = d => -dcl * (d.b - 1.96 * d.se), lo = d => -dcl * (d.b + 1.96 * d.se);
    t.selectAll('.bar').attr('y', d => y(v(d))).attr('height', d => y(0) - y(v(d)));
    t.selectAll('.ci').attr('y1', d => y(lo(d))).attr('y2', d => y(hi(d))).style('opacity', ci && dcl ? 1 : 0);
    const top = d => ci && dcl ? Math.max(v(d), hi(d)) : v(d);
    t.selectAll('.val').attr('y', d => y(top(d)) - 6).tween('text', function (d) {
      const n = this, i = d3.interpolate(n._v ?? 0, v(d)); n._v = v(d); return tt => { n.textContent = fs(i(tt)); };
    });
    t.selectAll('.person').attr('transform', d => `translate(${xb(d.k) + xb.bandwidth() / 2},${y(top(d)) - 24})`);
    const it = this._items, L = it[0], Hh = it[2];
    const yL = y(v(L)), yH = y(v(Hh)), xr = xb('high') + xb.bandwidth() + 8;
    const diff = Math.abs(v(L) - v(Hh));
    g.select('.gap path').transition(t).attr('d', `M${xr - 4},${yL} H${xr} V${yH} H${xr - 4}`).style('opacity', dcl ? 1 : 0);
    g.select('.gap text').transition(t).attr('x', xr + 2).attr('y', (yL + yH) / 2 - 8).attr('text-anchor', 'start')
      .style('opacity', dcl ? 1 : 0).tween('text', function () {
        const n = this, i = d3.interpolate(n._v ?? 0, diff); n._v = diff; return tt => { n.textContent = ext.narrow ? `Δ${i(tt).toFixed(1)}` : `Δ ${i(tt).toFixed(1)} pp`; };
      });
  });
}

/* ---------- 8. extension table ---------- */
function extTable() {
  const E = D.ext, ns = e => e.key === 'hhi' ? 'ns' : '';
  const row = (lab, fn, cls = '') => `<tr class="${cls}"><td>${lab}</td>${E.map(e => `<td class="${ns(e)}">${fn(e)}</td>`).join('')}</tr>`;
  document.getElementById('ext-table').innerHTML =
    `<thead><tr><th></th>${E.map(e => `<th class="${e.key === 'hhi' ? '' : 'hl'}">${e.short}</th>`).join('')}</tr></thead><tbody>
    ${row('Low half', e => f(e.low, 3) + '<sup>***</sup>', 'coef')}${row('', e => `(${e.lowSe.toFixed(3)})`, 'se')}
    ${row('High half', e => f(e.high, 3) + '<sup>***</sup>', 'coef')}${row('', e => `(${e.highSe.toFixed(3)})`, 'se')}
    ${row('Difference (high − low)', e => fs(e.int, 3) + '<sup>' + stars(e.intP) + '</sup>', 'coef')}${row('', e => `(${e.intSe.toFixed(3)})`, 'se')}
    ${row('p-value of difference', e => e.intP.toFixed(3), 'se')}${row('p-value adjusted for 3 tests', e => e.bonf.toFixed(3), 'se last')}
    </tbody><tfoot><tr><td>Counties low / high</td>${E.map(e => `<td>${d3.format(',')(e.nLow)} / ${d3.format(',')(e.nHigh)}</td>`).join('')}</tr></tfoot>`;
}

/* ---------- 9. quiz ---------- */
const MATH = { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false };
const typeset = el => { if (window.renderMathInElement) renderMathInElement(el, MATH); };
const KEY = 'sbl-quiz-v3';
const TTL = 60 * 60 * 1000;   // answers are forgotten 1 hour after the last change
const fresh = () => ({ answers: ['', '', ''], done: [false, false, false], unlocked: false, t: Date.now() });
let quiz = fresh();
try {
  localStorage.removeItem('sbl-quiz-v1'); localStorage.removeItem('sbl-quiz-v2');
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && s.answers && s.t && Date.now() - s.t < TTL) quiz = s; else localStorage.removeItem(KEY);
} catch (e) {}
const save = () => { quiz.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(quiz)); } catch (e) {} };
function resetQuiz() {
  quiz = fresh(); try { localStorage.removeItem(KEY); } catch (e) {}
  const a = document.querySelector('.menu a[data-sec=solutions]');
  if (a) { a.classList.add('locked'); a.classList.remove('unlocked'); }
  document.getElementById('go-solutions').setAttribute('aria-disabled', 'true');
  renderQuiz();
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CHEV = '<svg class="chev" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 5.5l3.5 3.5 3.5-3.5"/></svg>';
function accItem(id, head, inner, open) {
  return `<div class="acc ${open ? 'open' : ''}" id="${id}"><button class="acc-head" aria-expanded="${!!open}">${head}${CHEV}</button>
    <div class="acc-body"><div><div class="acc-inner">${inner}</div></div></div></div>`;
}
function toggleAcc(el, open) {
  const o = open ?? !el.classList.contains('open');
  el.classList.toggle('open', o); el.querySelector('.acc-head').setAttribute('aria-expanded', o);
}
document.addEventListener('click', e => {
  const h = e.target.closest('.acc-head'); if (h) toggleAcc(h.parentElement);
  const ex = e.target.closest('[data-expand]'), co = e.target.closest('[data-collapse]');
  if (ex) document.querySelectorAll(`#${ex.dataset.expand} .acc`).forEach(a => toggleAcc(a, true));
  if (co) document.querySelectorAll(`#${co.dataset.collapse} .acc`).forEach(a => toggleAcc(a, false));
});
const qStatus = i => quiz.done[i] ? '<span class="status ok">✓ Submitted</span>' : quiz.answers[i] ? '<span class="status">Draft</span>' : '<span class="status">Not answered</span>';
function qHead(i) {
  const q = D.questions[i];
  return `<span class="qn">Question ${i + 1}</span><span class="qt">${q.topic}</span><span class="pts">${q.points} points</span>${qStatus(i)}`;
}
function renderQuiz() {
  const box = document.getElementById('questions');
  const firstOpen = quiz.done.indexOf(false);
  box.innerHTML = D.questions.map((q, i) => accItem('q' + i, qHead(i),
    `<div class="q-body"><p class="q-intro">${q.intro}</p>
      <ol>${q.parts.map(p => `<li><span>${p[1]}</span><span class="pp">[${p[0]} pts]</span></li>`).join('')}</ol>
      <div class="q-answer-slot"></div></div>`, i === firstOpen)).join('');
  D.questions.forEach((q, i) => renderQBody(i));
  typeset(box);
  progress(false);
}
function refreshHead(i) {
  const acc = document.getElementById('q' + i);
  acc.classList.toggle('done', quiz.done[i]);
  acc.querySelector('.acc-head').innerHTML = qHead(i) + CHEV;
}
function renderQBody(i) {
  const body = document.querySelector(`#q${i} .q-answer-slot`);
  refreshHead(i);
  if (quiz.done[i]) {
    body.innerHTML = `<div class="q-answer">${esc(quiz.answers[i])}</div>
      <div class="q-actions"><button class="btn" data-edit>Edit answer</button></div>`;
    body.querySelector('[data-edit]').onclick = () => { quiz.done[i] = false; save(); renderQBody(i); progress(false); body.querySelector('textarea').focus(); };
  } else {
    body.innerHTML = `<textarea placeholder="Answer (a), (b) and (c) here" aria-label="Your answer to question ${i + 1}">${esc(quiz.answers[i])}</textarea>
      <div class="q-actions"><button class="btn primary" data-sub>Submit answer</button><span class="msg">Kept in this browser for one hour.</span></div>`;
    const ta = body.querySelector('textarea');
    ta.oninput = () => { const had = !!quiz.answers[i]; quiz.answers[i] = ta.value; save(); if (had !== !!ta.value) refreshHead(i); };
    body.querySelector('[data-sub]').onclick = () => {
      if (!ta.value.trim()) { ta.classList.remove('shake'); void ta.offsetWidth; ta.classList.add('shake'); body.querySelector('.msg').textContent = 'Please write an answer first.'; return; }
      quiz.answers[i] = ta.value.trim(); quiz.done[i] = true; save(); renderQBody(i); progress(true);
      // close this question and open the next unanswered one
      setTimeout(() => {
        toggleAcc(document.getElementById('q' + i), false);
        const nxt = quiz.done.indexOf(false);
        if (nxt >= 0) toggleAcc(document.getElementById('q' + nxt), true);
      }, 500);
    };
  }
}
function progress(animate) {
  const n = quiz.done.filter(Boolean).length;
  document.getElementById('np-count').textContent = `${n}/3`;
  document.getElementById('exam-pill').classList.toggle('done', n === 3);
  document.getElementById('quiz-fill').style.width = n / 3 * 100 + '%';
  document.getElementById('quiz-count').textContent = `${n}/3 submitted`;
  if (n === 3 && !quiz.unlocked) { quiz.unlocked = true; save(); unlock(animate); }
  else if (quiz.unlocked) unlock(false);
  else renderSolutions();
}
function unlock(animate) {
  const a = document.querySelector('.menu a[data-sec=solutions]');
  if (a) { a.classList.remove('locked'); a.classList.add('unlocked'); }
  document.getElementById('go-solutions').setAttribute('aria-disabled', 'false');
  renderSolutions();
}
function renderSolutions() {
  const lockBox = document.getElementById('solutions-locked'), wrap = document.getElementById('solutions-wrap'), body = document.getElementById('solutions-body');
  if (!quiz.unlocked) { lockBox.hidden = false; wrap.hidden = true; return; }
  lockBox.hidden = true; wrap.hidden = false;
  body.innerHTML = D.questions.map((q, i) => accItem('s' + i,
    `<span class="qn">${i + 1}. ${q.topic}</span><span class="pts">${q.points} points</span><span class="status"></span>`,
    `<div class="sol-grid">
        <div><div class="label">Your answer</div><div class="yours">${quiz.answers[i] ? esc(quiz.answers[i]) : '<em>No answer yet</em>'}</div></div>
        <div><div class="label">Suggested solution</div><p class="sol-q">${q.intro}</p><ol>${q.solution.map((s, k) => `<li><span class="sub-q">${q.parts[k][1]}</span><br>${s}</li>`).join('')}</ol></div>
      </div>`, i === 0)).join('');
  typeset(body);
}

/* ---------- controls wiring ---------- */
function setDecline(v) {
  state.decline = +v;
  document.querySelectorAll('input.decline').forEach(i => { i.value = v; i.style.setProperty('--p', (v / 40 * 100) + '%'); });
  document.querySelectorAll('.decline-out').forEach(o => { o.textContent = (v > 0 ? '−' : '') + v + ' pp'; });
  updateBars(220); updateExt(220);
}
document.querySelectorAll('input.decline').forEach(i => i.addEventListener('input', e => setDecline(e.target.value)));
document.getElementById('show-ci').addEventListener('change', e => { state.ci = e.target.checked; updateExt(400); });
seg('method-seg', 'method', () => { updateBars(700); updateWaffle(); updateTable(); });
seg('sample-seg', 'sample', updateBins);
seg('bins-seg', 'bins', updateBins);

/* ---------- reveal, scrollspy, counters ---------- */
document.querySelectorAll('.sec > *:not(.kicker), .card').forEach(e => e.classList.add('reveal'));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.chart').forEach(c => { if (c._play && !c._played) { c._played = true; setTimeout(c._play, 150); } });
  io.unobserve(e.target);
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(e => io.observe(e));
document.getElementById('reset-quiz').addEventListener('click', () => {
  if (confirm('Delete your answers and lock the solutions again?')) resetQuiz();
});

/* ---------- header: progress bar, chapter ticker, menu ---------- */
const secs = [...document.querySelectorAll('section.sec')];
const menu = document.getElementById('menu'), menuBtn = document.getElementById('menu-btn');
const LOCK = '<svg class="lock" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
menu.innerHTML = secs.map((s, i) => `<a href="#${s.id}" data-sec="${s.id}" class="${s.id === 'solutions' && !quiz.unlocked ? 'locked' : s.id === 'solutions' ? 'unlocked' : ''}"><i>${String(i + 1).padStart(2, '0')}</i>${s.dataset.title}${s.id === 'solutions' ? LOCK : ''}</a>`).join('');
const setMenu = o => { menu.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); };
menuBtn.addEventListener('click', e => { e.stopPropagation(); setMenu(!menu.classList.contains('open')); });
document.addEventListener('click', e => { if (!e.target.closest('.top-right')) setMenu(false); });
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
const fill = document.getElementById('progress-fill'), ticks = document.getElementById('progress-ticks');
const tkNum = document.getElementById('tk-num'), tkWin = document.querySelector('.tk-window');
let current = 0;
function placeTicks() {
  const max = document.documentElement.scrollHeight - innerHeight;
  ticks.innerHTML = secs.slice(1).map(s => `<span style="left:${Math.min(100, (s.offsetTop - 64) / max * 100)}%"></span>`).join('');
}
function setChapter(i) {
  if (i === current) return;
  const down = i > current; current = i;
  const old = tkWin.querySelector('.tk-title:not(.leaving)');
  const nu = document.createElement('span');
  nu.className = 'tk-title ' + (down ? 'in-up' : 'in-down');
  nu.textContent = secs[i].dataset.title;
  tkWin.appendChild(nu);
  void nu.offsetWidth;
  nu.className = 'tk-title';
  if (old) { old.classList.add('leaving', down ? 'out-up' : 'out-down'); setTimeout(() => old.remove(), 500); }
  tkNum.textContent = String(i + 1).padStart(2, '0');
  menu.querySelectorAll('a').forEach((a, k) => a.classList.toggle('active', k === i));
}
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  fill.style.width = (max > 0 ? Math.min(1, y / max) * 100 : 0) + '%';
  let i = 0;
  secs.forEach((s, k) => { if (s.offsetTop - innerHeight * 0.35 <= y) i = k; });
  if (y >= max - 2) i = secs.length - 1;
  setChapter(i);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', placeTicks);
menu.querySelector('a').classList.add('active');
function countUp() {
  document.querySelectorAll('[data-count]').forEach((el, k) => {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', fmt = el.dataset.fmt === 'int' ? d3.format(',') : d => d;
    d3.select(el).transition().delay(T(200 + k * 120)).duration(T(1100)).ease(d3.easeCubicOut)
      .tween('t', () => { const i = d3.interpolateRound(0, end); return t => { el.textContent = fmt(i(t)) + suf; }; });
  });
}

/* ---------- smooth expand / collapse for <details> ---------- */
document.querySelectorAll('details.math').forEach(d => {
  const sum = d.querySelector('summary'), body = d.querySelector('.math-body');
  const E = 'cubic-bezier(.2,.7,.2,1)';
  let anim;
  sum.addEventListener('click', e => {
    e.preventDefault();
    if (anim) anim.cancel();
    if (reduce) { d.open = !d.open; return; }
    if (!d.open || d.classList.contains('closing')) {
      d.classList.remove('closing'); d.open = true; d.classList.add('opening');
      const h = body.scrollHeight;
      anim = body.animate([{ height: '0px' }, { height: h + 'px' }], { duration: 480, easing: E });
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('opening')));
      anim.onfinish = () => { anim = null; };
    } else {
      d.classList.add('closing');
      const h = body.offsetHeight;
      anim = body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 360, easing: E });
      anim.onfinish = () => { d.open = false; d.classList.remove('closing'); anim = null; };
    }
  });
});

/* ---------- logo: pixel scramble on hover ---------- */
(() => {
  const el = document.querySelector('.scramble'); if (!el) return;
  const text = el.textContent, PX = '█▓▒░▚▞▖▗▘▝';
  el.innerHTML = [...text].map(ch => `<span class="ch">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  const chs = [...el.querySelectorAll('.ch')];
  const fixW = () => chs.forEach(s => { s.style.width = ''; s.style.width = s.getBoundingClientRect().width + 'px'; });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fixW);
  let raf, running = false;
  function run() {
    if (running || reduce) return; running = true;
    const t0 = performance.now(), dur = 650;
    const step = now => {
      const p = (now - t0) / dur;
      chs.forEach((s, i) => {
        const orig = text[i]; if (orig === ' ') return;
        const local = p * (chs.length + 6) - i;          // wave from left to right
        if (local > 0 && local < 6) { s.textContent = PX[(Math.random() * PX.length) | 0]; s.classList.add('px'); }
        else { s.textContent = orig; s.classList.remove('px'); }
      });
      if (p < 1) raf = requestAnimationFrame(step);
      else { chs.forEach((s, i) => { if (text[i] !== ' ') { s.textContent = text[i]; s.classList.remove('px'); } }); running = false; }
    };
    raf = requestAnimationFrame(step);
  }
  document.querySelector('.brand').addEventListener('mouseenter', run);
  document.querySelector('.brand').addEventListener('focus', run);
})();

/* ---------- lender list ---------- */
document.getElementById('lender-list').innerHTML = D.lenders.map(l =>
  `<div><dt><i style="background:${l.key === 'big4' ? D.big4Color : byKey[l.key].color}"></i>${l.name}</dt><dd>${l.def}</dd></div>`).join('');

/* ---------- init ---------- */
function drawAll() { drawShares(); drawBars(); drawWaffle(); drawBins(); drawTotal(); drawExt(); }
shareChips(); binChips(); regTable(); extTable(); drawAll(); setDecline(20); renderQuiz(); countUp(); placeTicks(); onScroll();
let rt; let lastW = innerWidth;
addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => { drawAll(); setDecline(state.decline); }, 150); });
addEventListener('load', () => {
  typeset(document.body); placeTicks();
});
})();
