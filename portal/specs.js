/* Home: "paste your laptop's specs". Reads what `system_profiler SPHardwareDataType` (Mac) or `systeminfo` (Windows)
   prints, with English or Chinese labels, and sets the memory picker. Everything happens in this browser tab:
   the text is never sent anywhere or stored, and it is cleared from the box once it has been read. */
(function (root) {
  'use strict';
  const MAC = { model: ['Model Name', '型号名称', '機型名稱'], id: ['Model Identifier', '型号标识符', '機型識別碼'], chip: ['Chip', '芯片', '晶片', 'Processor Name', '处理器名称', '處理器名稱'], memory: ['Memory', '内存', '記憶體'] };
  const WIN = { os: ['OS Name', 'OS 名称', '作業系統名稱'], maker: ['System Manufacturer', '系统制造商', '系統製造商'], model: ['System Model', '系统型号', '系統型號'], total: ['Total Physical Memory', '物理内存总量', '實體記憶體總計'], free: ['Available Physical Memory', '可用的物理内存', '可用實體記憶體'] };

  function parseSpecs(text) {
    const lines = String(text || '').split(/\r?\n/).map(l => l.trim());
    const get = labels => {
      for (const line of lines) {
        const m = line.match(/^([^:：]+)[:：]\s*(.+)$/);
        if (m && labels.some(l => m[1].trim().toLowerCase() === l.toLowerCase())) return m[2].trim();
      }
      return '';
    };
    const gb = s => { const m = s.match(/([\d.]+)\s*(GB|TB)/i); return m ? Number(m[1]) * (/TB/i.test(m[2]) ? 1024 : 1) : NaN; };
    const mb = s => { const m = s.match(/([\d.,\s ]+)\s*MB/i); return m ? Number(m[1].replace(/[^\d]/g, '')) / 1024 : NaN; };
    const macMemory = get(MAC.memory);
    if (macMemory) {
      return { os: 'macOS', computer: [get(MAC.model), get(MAC.id)].filter(Boolean).join(' · '), chip: get(MAC.chip), memoryGb: gb(macMemory), freeGb: null };
    }
    const total = get(WIN.total);
    if (total) {
      const maker = get(WIN.maker), model = get(WIN.model);
      const free = mb(get(WIN.free));
      return { os: get(WIN.os) || 'Windows', computer: model.toLowerCase().startsWith(maker.toLowerCase()) ? model : [maker, model].filter(Boolean).join(' '),
        chip: '', memoryGb: Math.round(mb(total) * 10) / 10, freeGb: Number.isFinite(free) ? Math.round(free * 10) / 10 : null };
    }
    return null;
  }
  // The memory button to press: the largest option the laptop really has (an "8 GB" Mac reports 8, Windows about 7.8).
  function pillFor(memoryGb) { return [4, 8, 16, 24, 32].reduce((pick, v) => (memoryGb >= v - 0.6 ? v : pick), 4); }

  const api = { parseSpecs, pillFor };
  root.LocalLabSpecs = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined' || !document.getElementById('specs-form')) return;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const form = document.getElementById('specs-form'), box = document.getElementById('specs-text'), out = document.getElementById('specs-out');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const specs = parseSpecs(box.value);
    if (!box.value.trim()) { out.innerHTML = '<p class="specs-err">Paste what the command printed first.</p>'; return; }
    if (!specs || !(specs.memoryGb > 0)) { out.innerHTML = '<p class="specs-err">That text has no memory line. Paste the whole output, or pick your memory above.</p>'; return; }
    box.value = '';
    const pill = pillFor(specs.memoryGb);
    const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
    out.innerHTML = `<dl class="specs-facts">${row('Computer', specs.computer)}${row('Chip', specs.chip)}${row('Memory', specs.memoryGb + ' GB' + (specs.freeGb != null ? ` (${specs.freeGb} GB free right now)` : ''))}${row('System', specs.os)}</dl>
      <p class="small">We picked <strong>${pill === 32 ? '32 GB+' : pill + ' GB'}</strong> for you. ${specs.freeGb != null && specs.freeGb < pill / 2 ? 'Little memory is free right now, so close some apps before you run a model.' : ''}</p>`;
    const button = document.querySelector(`#view-deploy .lab-pills [data-mem="${pill}"]`);
    if (button) button.click();
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
