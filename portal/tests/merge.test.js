'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../lab-data.js');
require('../preview-data.js');
require('../catalog-data.js');
require('../measured-data.js');
require('../guide.js');
const L = require('../learn.js');
const S = require('../specs.js');
const C = require('../catalog.js');

test('cloud or local: every combination of needs gets a suggestion', () => {
  const ids = L.CLOUD_NEEDS.map(n => n.id);
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    const on = ids.filter((_, i) => mask & (1 << i)), v = L.cloudVerdict(on);
    assert.ok(['none', 'local', 'cloud', 'both', 'local-limited'].includes(v.key));
    assert.ok(v.title && v.text);
    assert.equal(v.reasons.length, on.length);
  }
  assert.equal(L.cloudVerdict([]).key, 'none');
  assert.equal(L.cloudVerdict(['private']).key, 'local');
  assert.equal(L.cloudVerdict(['hard']).key, 'cloud');
  assert.equal(L.cloudVerdict(['private', 'hard']).key, 'both');
  assert.equal(L.cloudVerdict(['offline', 'current']).key, 'local-limited');
  assert.equal(L.cloudVerdict(['offline']).key, 'local');
});

test('cloud or local: the table covers both sides of every row', () => {
  for (const r of L.CLOUD_ROWS) { assert.ok(r.cloud && r.local); assert.ok(['', 'cloud', 'local'].includes(r.edge)); }
});

test('specs: a Mac in English', () => {
  const s = S.parseSpecs(`Hardware:\n\n    Hardware Overview:\n\n      Model Name: MacBook Air\n      Model Identifier: Mac16,12\n      Chip: Apple M4\n      Total Number of Cores: 10\n      Memory: 16 GB\n`);
  assert.equal(s.os, 'macOS'); assert.equal(s.memoryGb, 16); assert.equal(s.chip, 'Apple M4');
  assert.match(s.computer, /MacBook Air/);
  assert.equal(S.pillFor(s.memoryGb), 16);
});

test('specs: a Mac in Chinese, with a full-width colon', () => {
  const s = S.parseSpecs('硬件概览：\n  型号名称：MacBook Pro\n  芯片：Apple M3 Pro\n  内存：18 GB\n');
  assert.equal(s.memoryGb, 18); assert.equal(s.chip, 'Apple M3 Pro');
  assert.equal(S.pillFor(18), 16);
});

test('specs: Windows systeminfo in English and Chinese', () => {
  const en = S.parseSpecs('OS Name:                   Microsoft Windows 11 Home\nSystem Manufacturer:       LENOVO\nSystem Model:              21CB\nTotal Physical Memory:     7,862 MB\nAvailable Physical Memory: 2,104 MB\n');
  assert.equal(en.memoryGb, 7.7); assert.equal(en.freeGb, 2.1); assert.equal(en.computer, 'LENOVO 21CB');
  assert.equal(S.pillFor(en.memoryGb), 8);
  const zh = S.parseSpecs('OS 名称:          Microsoft Windows 11 家庭中文版\n系统制造商:       HP\n系统型号:         HP Laptop 15\n物理内存总量:     16,108 MB\n可用的物理内存:   9,320 MB\n');
  assert.equal(zh.memoryGb, 15.7); assert.equal(zh.computer, 'HP Laptop 15');
  assert.equal(S.pillFor(zh.memoryGb), 16);
});

test('specs: text without a memory line is not guessed', () => {
  assert.equal(S.parseSpecs('hello world'), null);
  assert.equal(S.parseSpecs(''), null);
  assert.equal(S.pillFor(2), 4); assert.equal(S.pillFor(64), 32);
});

test('trade-off: points come only from shared measurements, with answer time worked out', () => {
  const pts = C.tradeoffPoints(globalThis.LocalLabMeasured);
  const rows = globalThis.LocalLabMeasured.kinds.flatMap(k => k.models.filter(m => m.tps > 0 && m.peak_mib > 0));
  assert.equal(pts.length, rows.length);
  for (const p of pts) { assert.ok(p.tps > 0 && p.gib > 0 && p.seconds > 0); }
  assert.equal(C.answerSeconds({ tps: 64, ttft_ms: 500 }, 128), 2.5);
  assert.equal(C.answerSeconds({ tps: 0 }, 128), null);
  assert.deepEqual(C.tradeoffPoints({ kinds: [] }), []);
  assert.deepEqual(C.tradeoffPoints({ kinds: [{ device: 'x', models: [{ model: 'm', tps: 10, peak_mib: null }] }] }), []);
});
