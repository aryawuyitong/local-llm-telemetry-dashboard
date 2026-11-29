/* The catalog: everything the lab can set up, with every step, command, cost and undo, readable before anyone trusts it.
   It also draws the public table of what real laptops measured.
   Both come from generated files: catalog-data.js (the action registry and recipes.json) and measured-data.js
   (anonymous results people chose to share). Nothing here talks to a laptop. */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- pure helpers, shared with the tests
  function totals(recipe, platform) {
    const steps = recipe.steps[platform];
    const yours = steps.filter(s => s.kind === 'manual').length;
    return [['Steps', `${steps.length}, each one approved by you`], ['Space', `About ${recipe.adds_gb.toFixed(1)} GB, plus Ollama`], ['Internet', 'Yes, for the downloads'],
      ['Password', yours ? "The lab never asks. An installer you run yourself might" : 'No'], ['Money', 'Free']];
  }
  const costLine = risk => Object.values(risk).map(r => `${r.label}: ${r.value}`);
  // "Laptops like yours": the same memory first, then anything measured.
  function measuredFor(measured, model, memoryGb) {
    const rows = [];
    for (const kind of measured.kinds) for (const m of kind.models) if (m.model === model) rows.push({ ...m, device: kind.device, ram_gb: kind.ram_gb });
    return rows.sort((a, b) => (b.ram_gb === memoryGb) - (a.ram_gb === memoryGb));
  }
  const speedText = m => (m.tps_low === m.tps_high ? `${Math.round(m.tps)}` : `${Math.round(m.tps_low)}–${Math.round(m.tps_high)}`);
  // Trade-off view of the shared measurements: one point per laptop kind and model, only where both numbers exist.
  function tradeoffPoints(measured) {
    return (measured && measured.kinds || []).flatMap(k => k.models.filter(m => m.tps > 0 && m.peak_mib > 0)
      .map(m => ({ device: k.device, model: m.model, tps: m.tps, gib: Math.round(m.peak_mib / 102.4) / 10, seconds: answerSeconds(m, 128) })));
  }
  // Seconds until a reply of `tokens` tokens is finished: time to the first word, then writing at the measured speed.
  function answerSeconds(m, tokens) {
    if (!(m.tps > 0)) return null;
    return Math.round(((m.ttft_ms || 0) / 1000 + tokens / m.tps) * 10) / 10;
  }
  const api = { totals, costLine, measuredFor, speedText, tradeoffPoints, answerSeconds };
  root.LocalLabCatalogPage = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined' || !document.getElementById('catalog-recipes')) return;

  const data = root.LocalLabCatalogSetups, measured = root.LocalLabMeasured;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inLab = () => document.documentElement.dataset.mode === 'lab';
  let platform = /Win/i.test(navigator.platform || navigator.userAgent) ? 'windows' : 'mac';
  const open = new Set();

  function stepHtml(s, i) {
    return `<li><strong>${i + 1}. ${esc(s.title)}</strong>${s.kind === 'manual' ? ' <span class="badge">You do this one yourself</span>' : ''}
      <p>${esc(s.does)}</p>
      ${s.command ? `<p><code class="cmd">${esc(s.command)}</code></p>` : s.link ? `<p class="small muted">No command: you run the official installer from ${esc(s.link.replace('https://', ''))}.</p>` : ''}
      <p class="small muted">${costLine(s.risk).map(esc).join(' · ')}</p>
      ${s.undo ? `<p class="small muted">Undo: ${esc(s.undo)}</p>` : ''}</li>`;
  }

  function recipeHtml(r) {
    return `<article class="card cat-recipe"><h3>${esc(r.title)}</h3><p>${esc(r.why)}</p><p class="small muted">For: ${esc(r.for)}.</p>
      ${r.review.by ? `<p class="small muted">Reviewed by ${esc(r.review.by)} on ${esc(r.review.on)}.</p>` : ''}
      <dl class="risk">${totals(r, platform).map(([k, v]) => `<div class="${v === 'No' || v === 'Free' ? 'none' : 'note'}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <details data-cat-recipe="${esc(r.id)}" ${open.has(r.id) ? 'open' : ''}><summary>See every step and its exact command</summary><ol class="cat-steps">${r.steps[platform].map(stepHtml).join('')}</ol></details>
      <div class="row-actions">${inLab() ? `<button class="btn primary small" data-setup-recipe="${esc(r.id)}">Set this up on this laptop</button>`
        : '<a class="btn small" href="#preview">See it happen in the demo</a><a class="btn small" href="#deploy">Get the lab</a>'}</div></article>`;
  }

  function appHtml(a) {
    const card = a.install[platform];
    return `<article class="card"><h3>${esc(a.name)} <span class="small muted">about ${a.size_gb} GB</span></h3><p>${esc(a.what)}</p>
      <p><code class="cmd">${esc(card.command)}</code></p><p class="small muted">${costLine(card.risk).map(esc).join(' · ')}</p>
      <p class="small muted">Undo: <code class="cmd">${esc(a.remove[platform])}</code></p></article>`;
  }

  function render() {
    document.querySelectorAll('[data-cat-os]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.catOs === platform)));
    document.getElementById('catalog-recipes').innerHTML = `<div class="cards">${data.recipes.map(recipeHtml).join('')}</div>`;
    document.getElementById('catalog-apps').innerHTML = `<div class="cards">${data.apps.map(appHtml).join('')}</div>
      <p class="small muted">On a laptop without ${platform === 'mac' ? 'Homebrew' : 'winget'}, these become steps you do yourself from each app's official page.</p>`;
  }

  document.getElementById('view-catalog').addEventListener('click', e => {
    const os = e.target.closest('[data-cat-os]');
    if (os) { platform = os.dataset.catOs; render(); }
  });
  document.getElementById('catalog-recipes').addEventListener('toggle', e => {
    const id = e.target.dataset && e.target.dataset.catRecipe;
    if (id) { if (e.target.open) open.add(id); else open.delete(id); }
  }, true);
  render();

  // ---------------------------------------------------------------- real results from real laptops
  const box = document.getElementById('real-results');
  if (!box) return;
  const COLORS = ['#2f6b55', '#3157cf', '#a8461f', '#7d6410', '#6b3fa0'];
  // Labels to the right of each point, nudged down so no two overlap.
  function labelLayout(points, x, y) {
    const placed = [];
    [...points].sort((a, b) => y(a.tps) - y(b.tps)).forEach(p => {
      const text = p.model, px = x(p.gib), py = y(p.tps), lx = px + 11, w = text.length * 6.6;
      let ly = py + 4;
      for (let guard = 0; guard < 20; guard++) {
        const hit = placed.find(o => lx < o.x + o.w && o.x < lx + w && Math.abs(o.y - ly) < 14);
        if (!hit) break;
        ly = hit.y + 14;
      }
      placed.push({ text, x: lx, y: ly, w, px, py, moved: Math.abs(ly - (py + 4)) > 1 });
    });
    return placed;
  }
  function tradeoffHtml(points) {
    if (!points.length) return '';
    const devices = [...new Set(points.map(p => p.device))], color = p => COLORS[devices.indexOf(p.device) % COLORS.length];
    const W = 460, H = 300, L = 48, R = 16, T = 16, B = 40;
    const nice = v => { const e = 10 ** Math.floor(Math.log10(v)), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
    const stepX = nice(Math.max(...points.map(p => p.gib)) / 4), stepY = nice(Math.max(...points.map(p => p.tps)) / 4);
    const maxX = Math.ceil(Math.max(...points.map(p => p.gib)) * 1.3 / stepX) * stepX, maxY = Math.ceil(Math.max(...points.map(p => p.tps)) * 1.1 / stepY) * stepY;
    const x = v => L + (v / maxX) * (W - L - R), y = v => H - B - (v / maxY) * (H - T - B);
    const ticks = (max, step) => Array.from({ length: Math.round(max / step) + 1 }, (_, i) => Math.round(step * i * 100) / 100);
    const scatter = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Speed against peak memory for each measured model"><g font-size="11" fill="#62716c">
      ${ticks(maxY, stepY).map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#d8ddd3"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${ticks(maxX, stepX).map(v => `<text x="${x(v)}" y="${H - B + 16}" text-anchor="middle">${v}</text>`).join('')}
      <text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">Peak memory (GiB) → more memory</text>
      <text transform="translate(12 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle">Speed (tokens/s)</text></g>
      ${points.map(p => `<circle cx="${x(p.gib)}" cy="${y(p.tps)}" r="7" fill="${color(p)}" fill-opacity=".85"><title>${esc(p.model)} on ${esc(p.device)}: ${p.tps} tokens/s, ${p.gib} GiB</title></circle>`).join('')}
      ${labelLayout(points, x, y).map(l => `${l.moved ? `<line x1="${l.px + 7}" y1="${l.py}" x2="${l.x - 2}" y2="${l.y - 4}" stroke="#b9beb4"/>` : ''}<text x="${l.x}" y="${l.y}" font-size="12" fill="#192e2b">${esc(l.text)}</text>`).join('')}</svg>`;
    const slow = Math.max(...points.map(p => p.seconds)), sorted = [...points].sort((a, b) => a.seconds - b.seconds);
    const bars = `<div class="tradeoff-bars">${sorted.map(p => `<div class="tradeoff-bar"><span class="tradeoff-name">${esc(p.model)}<span class="small muted">${esc(p.device)}</span></span>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width="${Math.max(2, p.seconds / slow * 100)}" height="10" rx="2" fill="${color(p)}"/></svg><b>${p.seconds.toFixed(1)} s</b></div>`).join('')}</div>`;
    return `<h2 class="tradeoff-title">The trade-off: speed against memory</h2>
      <p>Bigger models usually answer better, but they need more memory and write more slowly. Each point is one model on one kind of laptop.</p>
      <div class="tradeoff-grid"><div class="card"><h3>Speed vs. peak memory</h3>${scatter}<p class="small muted">Up and to the left is better: fast, and light on memory.</p></div>
        <div class="card"><h3>Time to a full answer</h3><p class="small muted">A 128-token reply (about a short paragraph): time to the first word, plus writing at the measured speed.</p>${bars}</div></div>
      ${devices.length > 1 ? `<p class="small">${devices.map(d => `<span class="tradeoff-key" data-c="${COLORS[devices.indexOf(d) % COLORS.length]}"></span>${esc(d)}`).join(' &nbsp; ')}</p>` : ''}
      <p class="small muted">Only models someone has measured appear here. ${points.length < 4 ? 'So far that is only a few small models; Llama, Gemma, Phi and Mistral appear once their results are shared.' : ''}</p>`;
  }
  const kinds = measured.kinds.length;
  box.innerHTML = kinds ? `<p><strong>${measured.sessions} measurement sessions from ${kinds} kind${kinds === 1 ? '' : 's'} of laptop so far.</strong> Each was shared by someone who ran the lab. A results file doesn't say who sent it, so laptops are grouped by chip and memory.</p>
    <div class="card table-wrap"><table><caption class="sr-only">What real laptops measured</caption>
      <thead><tr><th scope="col">Laptop</th><th scope="col">Model</th><th scope="col" class="num">Speed (tokens/s)</th><th scope="col" class="num">First word</th><th scope="col" class="num">Peak memory</th><th scope="col" class="num">Runs</th><th scope="col">Latest</th></tr></thead>
      <tbody>${measured.kinds.map(k => k.models.map(m => `<tr><td>${esc(k.device)}<div class="small muted">${esc(k.os)}</div></td><td>${esc(m.model)}</td><td class="num">${esc(speedText(m))}</td>
        <td class="num">${m.ttft_ms == null ? '–' : m.ttft_ms + ' ms'}</td><td class="num">${m.peak_mib == null ? '–' : (m.peak_mib / 1024).toFixed(1) + ' GiB'}</td><td class="num">${m.runs}</td><td>${esc(m.last)}</td></tr>`).join('')).join('')}</tbody></table></div>
    <p class="small muted">Speed is the middle result of each session; a range means sessions differed. These are a few people's laptops, not a benchmark, so yours may differ.</p>
    ${tradeoffHtml(tradeoffPoints(measured))}
    <details class="cat-share"><summary>Add your laptop</summary><p>Run a measurement in the lab's <strong>Measure</strong> page, then press <strong>Download JSON</strong>. The file has no name, account or folder path in it. Open it to check, then send it to the team. The lab never sends anything for you.</p>
      <p><a href="https://github.com/aryawuyitong/local-llm-telemetry-dashboard/tree/main/evaluation/measurements" target="_blank" rel="noopener noreferrer">How shared results are checked and added</a></p></details>`
    : '<p>No one has shared a measurement yet.</p>';
  box.querySelectorAll('.tradeoff-key').forEach(s => { s.style.background = s.dataset.c; });
})(typeof globalThis !== 'undefined' ? globalThis : this);
