/* "What each model did to a real laptop": the Home page's view of the team's measured sessions, shown before anyone
   installs anything. Every number comes from measured-data.js (generated from evaluation/measurements/); nothing is typed
   in here. Models in the catalog that nobody has measured are named, never hidden. */
(function (root) {
  'use strict';

  // One row per model per kind of laptop, with memory also as a share of that laptop's RAM.
  function expectRows(measured) {
    const rows = [];
    for (const kind of (measured && measured.kinds) || []) for (const m of kind.models) {
      const gib = m.peak_mib == null ? null : Math.round(m.peak_mib / 102.4) / 10;
      rows.push({ model: m.model, device: kind.device, ram_gb: kind.ram_gb, runs: m.runs,
        tps: m.tps, speed: m.tps_low === m.tps_high ? `${Math.round(m.tps)}` : `${Math.round(m.tps_low)}–${Math.round(m.tps_high)}`,
        gib, memPct: gib == null || !kind.ram_gb ? null : Math.round(gib / kind.ram_gb * 100),
        cpu: m.cpu_pct == null ? null : Math.round(m.cpu_pct) });
    }
    return rows.sort((a, b) => a.device.localeCompare(b.device) || b.tps - a.tps);
  }
  // Catalog models with no measurement yet, so a visitor sees every family the lab allows.
  function notMeasured(models, measured) {
    const seen = new Set(expectRows(measured).map(r => r.model));
    return (models || []).map(m => m.ollama_tag).filter(tag => !seen.has(tag));
  }

  const api = { expectRows, notMeasured };
  root.LocalLabExpect = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  function render() {
    const box = document.getElementById('expect-body');
    if (!box) return;
    const rows = expectRows(root.LocalLabMeasured), missing = notMeasured((root.LocalLabCatalog || {}).models, root.LocalLabMeasured);
    if (!rows.length) { box.innerHTML = '<p>No one has shared a measurement yet.</p>'; return; }
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fastest = Math.max(...rows.map(r => r.tps));
    const bar = (share, color) => `<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="10" rx="3" fill="#e6e9df"/>`
      + `<rect width="${Math.max(2, Math.min(100, share))}" height="10" rx="3" fill="${color}"/></svg>`;
    const metric = (label, value, share, color) => `<div class="expect-metric"><div class="expect-row"><span>${label}</span><b>${value}</b></div>${share == null ? '' : bar(share, color)}</div>`;
    box.innerHTML = `<div class="expect-grid">${rows.map(r => `<article class="expect-card"><h3>${esc(r.model)}</h3><p class="expect-device">${esc(r.device)} · ${r.runs} runs</p>
        ${metric('Speed', `${esc(r.speed)} tokens/s`, r.tps / fastest * 100, '#2f6b55')}
        ${metric('Memory at peak', r.gib == null ? 'not measured' : `${r.gib} GiB · ${r.memPct}% of ${r.ram_gb} GB`, r.memPct, '#a8461f')}
        ${metric('Processor (CPU)', r.cpu == null ? 'not measured' : `${r.cpu}%`, r.cpu, '#3157cf')}
        ${metric('Graphics chip (GPU)', 'not measured', null)}</article>`).join('')}</div>
      <p class="expect-note">Speed is how fast the model writes: 40 tokens a second is about 30 words a second. CPU is the share of the whole processor. On these Macs the graphics chip shares memory and does much of the work, which the lab doesn't measure yet.</p>
      ${missing.length ? `<p class="expect-missing">Not measured yet, but the lab can set them up: ${missing.map(t => `<code>${esc(t)}</code>`).join(' ')}. <a href="#catalog">See all models in the Catalog</a>.</p>` : ''}`;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})(typeof globalThis !== 'undefined' ? globalThis : this);
