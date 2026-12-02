'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../lab-data.js');
require('../measured-data.js');
const E = require('../expect.js');
const measured = globalThis.LocalLabMeasured, catalog = globalThis.LocalLabCatalog;

test('every measured model on every kind of laptop gets a card, with numbers only from measured data', () => {
  const rows = E.expectRows(measured);
  const expected = measured.kinds.reduce((n, k) => n + k.models.length, 0);
  assert.equal(rows.length, expected);
  for (const r of rows) {
    const kind = measured.kinds.find(k => k.device === r.device), m = kind.models.find(x => x.model === r.model);
    assert.equal(r.tps, m.tps);
    assert.equal(r.gib, Math.round(m.peak_mib / 102.4) / 10);
    assert.equal(r.memPct, Math.round(r.gib / kind.ram_gb * 100));
    assert.equal(r.cpu, m.cpu_pct == null ? null : Math.round(m.cpu_pct));
  }
});

test('the fastest model comes first on each laptop', () => {
  const rows = E.expectRows(measured);
  for (const device of new Set(rows.map(r => r.device))) {
    const tps = rows.filter(r => r.device === device).map(r => r.tps);
    assert.deepEqual(tps, [...tps].sort((a, b) => b - a));
  }
});

test('models nobody has measured are named, not hidden, so every family shows', () => {
  const missing = E.notMeasured(catalog.models, measured);
  const shown = new Set([...E.expectRows(measured).map(r => r.model), ...missing]);
  for (const m of catalog.models) assert.ok(shown.has(m.ollama_tag), m.ollama_tag);
  for (const tag of missing) assert.ok(!E.expectRows(measured).some(r => r.model === tag), tag);
});

test('a missing measurement stays missing instead of becoming zero', () => {
  const rows = E.expectRows({ kinds: [{ device: 'Test chip, 8 GB', ram_gb: 8, models: [{ model: 'x', tps: 10, tps_low: 10, tps_high: 10, peak_mib: null, cpu_pct: null, runs: 9 }] }] });
  assert.equal(rows[0].gib, null);
  assert.equal(rows[0].memPct, null);
  assert.equal(rows[0].cpu, null);
});
