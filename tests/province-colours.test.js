/**
 * The colours of the country view under a filter. The case of 0.13.22: with one chain chosen (Black Canyon: Bangkok 106,
 * Tak 2) the provinces whose count was the upper end of its class were painted like Bangkok.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './helpers.js';
import {buildProvinceModel} from '../js/provinces.js';
import {filterRows, brandKey} from '../js/model.js';
import {COUNT_SCALE} from '../js/scales.js';

const step = p => COUNT_SCALE.lut.indexOf(p.fill);

test('filter on: a province with 2 outlets is not painted like Bangkok with 106', () => {
  const {provincesGeo} = load();
  const counts = {BKK: 106, NBI: 18, PTE: 15, CBI: 15, CMI: 13, CCO: 7, NMA: 6, PLK: 5, RBR: 3, TAK: 2, PKN: 2, NPM: 2, PYO: 1};
  const rows = Object.entries(counts).flatMap(([province, n]) => Array.from({length: n}, () => ({province})));
  const by = new Map(buildProvinceModel(rows, provincesGeo).provinces.map(p => [p.code, p]));
  for (const [code, n] of Object.entries(counts)) assert.equal(by.get(code).count, n, code);
  assert.equal(step(by.get('BKK')), 40);
  for (const code of ['TAK', 'PKN', 'NPM', 'PLK', 'CCO', 'CBI']) assert.notEqual(by.get(code).fill, by.get('BKK').fill, code);
  assert.equal(step(by.get('TAK')), 0, '2 of 106 is in the first class (1–2)');
  const order = Object.keys(counts).map(code => by.get(code)).sort((a, b) => a.count - b.count);
  for (let i = 1; i < order.length; i++) assert.ok(step(order[i]) >= step(order[i - 1]), `${order[i].code} ${order[i].count} after ${order[i - 1].code} ${order[i - 1].count}`);
});

test('every chain and every food type of this release: more outlets never get a lighter colour, only the top gets the darkest', () => {
  const {data, provincesGeo} = load();
  const keys = [...new Set(data.rows.filter(r => r.brand).map(brandKey))].slice(0, 200);
  const filters = [{}, ...data.groups.map(g => ({group: g.id})), ...keys.map(brand => ({brand}))];
  const byBrand = new Map();
  for (const r of data.rows) if (r.brand) { const k = brandKey(r); if (!byBrand.has(k)) byBrand.set(k, []); byBrand.get(k).push(r); }
  let views = 0;
  for (const f of filters) {
    const m = buildProvinceModel(f.brand ? byBrand.get(f.brand) : filterRows(data.rows, f), provincesGeo);
    const shown = m.provinces.filter(p => p.count > 0).sort((a, b) => a.count - b.count);
    for (let i = 1; i < shown.length; i++) assert.ok(step(shown[i]) >= step(shown[i - 1]), `${JSON.stringify(f)}: ${shown[i].code} ${shown[i].count}`);
    const top = m.classes.classes.at(-1);
    for (const p of shown) if (step(p) === 40) assert.ok(p.count >= top.lower, `${JSON.stringify(f)}: ${p.code} ${p.count} is not in the top class`);
    views++;
  }
  assert.ok(views > 100, `${views} views`);
});
