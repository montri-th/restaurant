/**
 * Outlets that stand at the point of their centre (docs/host-points.json, scripts/host-points.py): which they are, whose
 * point it is, how the map groups them and what the panels say. They are never taken for a point of the outlet.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readJSON} from './helpers.js';
import {decodeRegister, hostKey} from '../js/register.js';
import {hostGroups, registerMatch, registerFilter} from '../js/register-layer.js';
import {renderOutlet} from '../js/register-panel.js';

const raw = readJSON('data/chains.json'), record = readJSON('docs/host-points.json'), reg = decodeRegister(raw);
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const metres = (a, b) => Math.hypot((b[0] - a[0]) * 110574, (b[1] - a[1]) * 111320 * Math.cos(a[0] * Math.PI / 180));

test('every outlet of the record stands at the point it names, and no other outlet does', () => {
  const at = new Map(record.outlets.map(([id, k, how, lat, lon]) => [id, {k, how, lat, lon}]));
  const drawn = reg.outlets.filter(o => o.hostPoint);
  assert.ok(drawn.length > 1500 && drawn.length <= at.size);
  for (const o of drawn) {
    const r = at.get(o.id);
    assert.ok(r, `${o.id} is in the record`);
    const [lat, lon] = r.k >= 0 ? record.centres[r.k].slice(3) : [r.lat, r.lon];
    assert.ok(metres([o.latitude, o.longitude], [lat, lon]) < 1, `${o.id} at the point of the record`);
    assert.equal(o.host?.id ?? null, r.k >= 0 ? record.centres[r.k][0] : null);
    if (r.k >= 0) assert.ok(o.host.th && o.host.en, `${o.id}: the centre has a name`);
  }
  assert.equal(raw.meta.stats.hostPoint, drawn.length);
  assert.equal(raw.meta.stats.movedToHost, drawn.filter(o => at.get(o.id).how === 'moved').length);
});

test('a corrected point lay more than 1 km from the centre the outlet is named for', () => {
  const moved = record.outlets.filter(r => r[2] === 'moved');
  assert.ok(moved.length > 30 && moved.length < 120, `${moved.length} corrected`);
  for (const [id, k, , lat, lon] of moved) assert.ok(metres([lat, lon], record.centres[k].slice(3)) > 1000, id);
});

test('the brand kept without points has none', () => {
  const rows = reg.outlets.filter(o => o.brand.id === 'ROOT-BR-cpf-pos-network');
  assert.ok(rows.length > 1000 && rows.every(o => !o.hasPoint && !o.hostPoint));
});

test('the map draws one sign per centre, for exactly the outlets a selection holds', () => {
  const all = hostGroups(reg.outlets);
  assert.equal(all.reduce((n, g) => n + g.outlets.length, 0), raw.meta.stats.hostPoint);
  assert.equal(new Set(all.map(g => g.key)).size, all.length);
  for (const g of all) assert.ok(g.outlets.every(o => hostKey(o) === g.key && o.longitude === g.longitude && o.latitude === g.latitude), g.key);
  const big = all.reduce((a, g) => (g.outlets.length > a.outlets.length ? g : a)), brand = big.outlets[0].brand.index;
  assert.ok(big.outlets.length > 20 && big.host, 'the largest centre');
  const one = hostGroups(reg.outlets, registerMatch({brand}));
  assert.ok(one.length && one.every(g => g.outlets.every(o => o.brand.index === brand)));
  assert.deepEqual(registerFilter({brand}), ['==', ['get', 'b'], brand], 'the map filter and the group test read the same selection');
  assert.equal(hostGroups(reg.outlets, registerMatch({ids: [big.outlets[0].index]})).length, 1);
});

test('the outlet’s panel says whose point it is and lists the others there', () => {
  const o = reg.outlets.find(x => x.hostPoint && x.host), own = reg.outlets.find(x => x.hasPoint && !x.hostPoint);
  const others = (reg.byHostPoint.get(hostKey(o)) || []).filter(x => x !== o);
  for (const x of [o, ...others, own]) Object.assign(x, {kind: 'outlet', series: 1});
  const html = text(renderOutlet({reg, outlet: o, sameHost: others}));
  assert.match(html, new RegExp(`จุดของ ${o.host.th.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ไม่ใช่จุดของร้าน`));
  if (others.length) assert.match(html, /ร้านเครืออื่นที่จุดของศูนย์เดียวกัน/);
  assert.doesNotMatch(text(renderOutlet({reg, outlet: own})), /ไม่ใช่จุดของร้าน/);
});
