/**
 * The building of a shop that stands alone (js/lone-building.js): how it is found, the words that say so, and that the page
 * uses them. The same file in every demo that carries the module.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createLoneBuilding, signOf} from '../js/lone-building.js';
import {buildingWords, distanceToRingM, PLACE_GROUND_LAYER} from '../js/shell/venue-campus.js';

const AT = [100.56, 13.74], M = 1 / 110574, K = 1 / (111320 * Math.cos((AT[1] * Math.PI) / 180));
/** A square building of `size` metres whose near wall stands `gap` metres east of the point. */
const east = (id, gap, size = 12) => { const [x, y] = AT, w = x + gap * K, e = w + size * K, s = y - (size / 2) * M, n = y + (size / 2) * M; return {id, outer: [[w, s], [e, s], [e, n], [w, n], [w, s]], holes: [], bbox: [w, s, e, n]}; };
const over = pieces => { const at = {pieces, version: 1}; return {at, lone: createLoneBuilding({buildings: () => at.pieces, version: () => at.version})}; };

test('the building the point stands in, else the nearest within 25 m with its distance, else none', () => {
  const {lone} = over([east(1, 8), east(2, 20)]);
  assert.deepEqual(lone.stateOf('a', AT, {inside: true}), {how: 'inside', distanceM: 0});
  const near = lone.stateOf('a', AT);
  assert.equal(near.how, 'nearest'); assert.equal(near.pieceId, 1); assert.ok(Math.abs(near.distanceM - 8) < 0.2);
  assert.equal(over([east(1, 24)]).lone.stateOf('a', AT).how, 'nearest');
  assert.equal(over([east(1, 27)]).lone.stateOf('a', AT).how, 'none', 'a building out of reach shows that the buildings there are read');
  // Never the larger one behind the nearest: the words say the nearest.
  assert.equal(over([east(1, 3, 6), east(2, 9, 60)]).lone.stateOf('a', AT).pieceId, 1);
});

test('none is said only once the buildings round the point have been read', () => {
  const {at, lone} = over([]);
  assert.equal(lone.stateOf('a', AT), undefined);
  lone.read({tiles: 0}, AT); assert.equal(lone.stateOf('a', AT), undefined, 'no tile came');
  lone.read({tiles: 4}, [AT[0] + 900 * K, AT[1]]); assert.equal(lone.stateOf('a', AT), undefined, 'read round another place');
  lone.read({tiles: 4}, AT); assert.equal(lone.stateOf('a', AT).how, 'none');
  // Buildings that arrive later answer again.
  at.pieces = [east(7, 5)]; at.version = 2;
  assert.equal(lone.stateOf('a', AT).pieceId, 7);
});

test('while the mall sites have not answered nothing is said of a lone shop, and the page looks again', async () => {
  const pause = ms => new Promise(r => setTimeout(r, ms));
  let looks = 0, sited = false;
  const lone = createLoneBuilding({buildings: () => [east(1, 8)], version: () => 1, everyMs: 1, again: () => { looks++; if (looks < 4) lone.stateOf('a', AT, {sited}); }});
  assert.equal(lone.stateOf('a', AT, {sited}), undefined);
  assert.equal(lone.stateOf('a', AT, {sited, inside: true}).how, 'inside', 'a building that holds the point needs no site');
  await pause(40); assert.equal(looks, 4, 'asked again while it waits, and no more once nobody asks');
  sited = true; assert.equal(lone.stateOf('a', AT, {sited}).how, 'nearest');
  // A site file that never comes: after twenty looks the building is said from what is known.
  let last; const stuck = createLoneBuilding({buildings: () => [east(1, 8)], version: () => 1, everyMs: 1, again: () => { last = stuck.stateOf('b', AT, {sited: false}); }});
  assert.equal(stuck.stateOf('b', AT, {sited: false}), undefined); await pause(200); assert.equal(last?.how, 'nearest');
});

test('the words are those of every CityMETER demo, and a nearest building is never said to be the one', () => {
  const {lone} = over([]);
  assert.equal(lone.words({how: 'nearest', distanceM: 7.6}), buildingWords({how: 'nearest', distanceM: 7.6}));
  assert.match(lone.words({how: 'nearest', distanceM: 7.6}), /ห่าง 8 ม\. · ยังไม่ยืนยัน/);
  assert.equal(lone.words({how: 'none'}), buildingWords({how: 'none'}));
  assert.match(lone.words(undefined), /^กำลังอ่าน/);
  assert.match(createLoneBuilding({buildings: () => [], version: () => 0, lang: 'en'}).words({how: 'nearest', distanceM: 7.6}), /8 m away · not confirmed/);
});

test('dashes stand on the ground round a building that is only the nearest one, and round no other', () => {
  const piece = east(1, 8), dashes = signOf(piece).features[0].geometry.coordinates;
  assert.ok(dashes.length > 6);
  for (const at of dashes.flat()) assert.ok(distanceToRingM(at, piece.outer) > 1.6 && distanceToRingM(at, piece.outer) < 3.6);
  const layers = new Map(), drawn = [], map = {getLayer: id => layers.get(id), getSource: id => (id === PLACE_GROUND_LAYER && layers.has('source') ? {setData: d => drawn.push(d.features.length)} : null),
    addSource: () => layers.set('source', true), addLayer: (l, before) => layers.set(l.id, {...l, before}), removeLayer: id => layers.delete(id), removeSource: () => layers.delete('source')};
  const {at, lone} = over([piece]);
  lone.sign({how: 'nearest', pieceId: 1});      // before there is a map: nothing to draw on
  lone.install(map, {beforeId: 'roads'}); assert.equal(layers.get(PLACE_GROUND_LAYER).before, 'roads');
  const near = lone.stateOf('a', AT);
  lone.sign(near); lone.sign(near); assert.deepEqual(drawn, [1], 'the same building is drawn once');
  for (const other of [{how: 'inside', distanceM: 0}, {how: 'none'}, undefined, null]) { lone.sign(near); lone.sign(other); assert.equal(drawn.at(-1), 0); }
  at.version = 2; lone.sign(lone.stateOf('a', AT)); assert.equal(drawn.at(-1), 1);
  lone.install(map, {beforeId: 'roads'}); lone.sign(lone.stateOf('a', AT)); assert.equal(drawn.at(-1), 1, 'drawn again after a change of style');
});

test('the page lights the nearest building of a lone shop and says how it was found', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), panel = readFileSync(new URL('../js/panel.js', import.meta.url), 'utf8');
  assert.match(app, /lone\.read\(result, state\.map\?\.getCenter\(\)\.toArray\(\)\)/, 'the map says when its buildings are read');
  assert.match(app, /lone\.stateOf\([^\n]*\{inside: Boolean\(state\.join\?\.byRow\.get\([^\n]*sited: !/, 'the page asks its own join first, and waits for the mall sites');
  assert.match(app, /again: \(\) => \{ if \(state\.loaded\) applyJoin\(\); \}/);
  assert.match(app, /how === 'nearest'/); assert.match(app, /lone: loneLine\(\)/);
  assert.match(panel, /esc\(d\.lone\)/, 'the line stands in the panel of the shop');
  assert.match(app, /lone\.install\(map, \{beforeId: [^\n]+\}\);\n  state\.massing = installMassing\(map/, 'the dashes lie under every building');
  assert.match(app, /lone\.sign\(loneState\(\)\);/);
  // A page that remembers the building of the open point (Restaurant): an answer that comes after the join is lit too.
  const remembered = /\nfunction pointBuildingIds\(\) \{[\s\S]*?\n\}\n/.exec(app)?.[0];
  if (remembered) {
    const join = {byRow: new Map(), buildings: new Map([['osm:7', {kind: 'osm', ref: 7}]])}, none = () => null; let answer;
    const ids = new Function('state', 'loneState', 'storeLand', 'outletLand', 'currentVenue', 'wholeOf', `${remembered} return pointBuildingIds;`)({panel: {mode: 'store', id: 'a'}, join, hosted: new Map()}, () => answer, none, none, none, b => [b.ref]);
    assert.deepEqual(ids(), [], 'the mall sites have not answered'); answer = {how: 'nearest', pieceId: 7, distanceM: 6}; assert.deepEqual(ids(), [7]); answer = {how: 'none'}; assert.deepEqual(ids(), []);
  }
  // A page with a second register (Restaurant): the panel of its outlet says the same line.
  const second = new URL('../js/register-panel.js', import.meta.url);
  if (existsSync(second)) { assert.match(readFileSync(second, 'utf8'), /esc\(lone\)/); assert.match(app, /return renderOutlet\([^\n]*lone: loneLine\(\)\}\);/); assert.match(app, /if \(mode === 'outlet'\) \{ const l = loneState\(\)/); }
});
