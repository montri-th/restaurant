/**
 * How the area has changed (time-series plan TS-68): js/context-trends.js reads the context files Administrative Area
 * publishes. The documents here are small fixtures in the
 * citymeter-trend/1 contract, so the tests do not depend on the other demo's files.
 *   files     the population pack follows the province, every other view is one file; a district reads its own
 *             population and its province for the rest; the country has no moves
 *   section   the switch, the level line, a flow read part by part, each view's definition line, one source line with
 *             the source, the date it was read, the unit and the outline; loading, failed and empty; English
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {AA_TREND, contextFile, readAt, contextDoc, validContext, viewsAt, viewFor, contextSection} from '../js/context-trends.js';
import {TREND_SCHEMA, TREND_PACK_SCHEMA} from '../js/shell/trend.js';

const text = html => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const YEARLY = {rule: 'yearly-first-last', flatPct: 2, consistency: [80, 60]};
const MONTHLY = {rule: 'monthly-12v12', flatPct: 2, minMeasured: 22, consistency: [80, 60]};
const source = {name: 'fixture', file: 'fixture', retrievedAt: '2026-12-16T20:14:26+07:00', sha256: '0'.repeat(64)};
const months = Array.from({length: 36}, (_, i) => `${2024 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`);
const years = (from, to) => Array.from({length: to - from + 1}, (_, i) => String(from + i));

function yearly(id, from, to, places, {parts = null, unit = 'คน', level = 'province'} = {}) {
  const series = (base, step) => years(from, to).map((y, i) => [y, base + step * i, 'measured']);
  const areas = {};
  for (const [at, base] of places) areas[at] = parts ? parts.flatMap((p, k) => series(base - 1000 * k, k ? 40 : -60).map(q => [...q, p.id])) : series(base, 25);
  const unitEn = {'คน': 'people', 'ครั้ง': 'moves', 'พันคน': 'thousand people', 'ล้านหน่วย': 'GWh'}[unit];
  return {schema: TREND_SCHEMA, measure: {id, th: id, en: id, unit, unitEn, denominator: null, kind: parts ? 'S3' : 'S1', additive: true, ...(parts ? {parts} : {})},
    source, time: {mode: 'YEAR', grain: 'year', start: String(from), end: String(to), preliminaryFrom: null, calendar: 'gregorian'},
    boundary: {level, version: 'fixture'}, segments: [{id: 's', from: String(from), to: String(to), definition: 'd', definitionEn: 'd'}],
    areas, parents: Object.fromEntries(Object.keys(areas).filter(a => a !== 'TH').map(a => [a, 'TH'])),
    display: {chart: parts ? 'inout' : 'bars', transform: 'none', scale: 'landometer-series-10-v8', question: `คำถาม ${id}`, questionEn: `Question ${id}`, table: true},
    direction: YEARLY, notes: []};
}
const population = {schema: TREND_SCHEMA, measure: {id: 'population', th: 'คนในทะเบียน', en: 'Registered population', unit: 'คน', unitEn: 'people', denominator: null, kind: 'S1', additive: true, stock: true},
  source, time: {mode: 'MONTH', grain: 'month', start: months[0], end: months.at(-1), preliminaryFrom: null, calendar: 'gregorian'},
  boundary: {level: 'district', version: 'fixture'}, segments: [{id: 's', from: months[0], to: months.at(-1), definition: 'd', definitionEn: 'd'}],
  areas: Object.fromEntries([['TH', 65e6], ['KKN', 1.8e6], ['KKN/D/4001', 4.1e5]].map(([at, v]) => [at, months.map((m, i) => [m, v + i * 10, 'measured'])])),
  parents: {KKN: 'TH', 'KKN/D/4001': 'KKN'},
  display: {chart: 'line', transform: 'none', scale: 'landometer-series-10-v8', question: 'คำถาม population', questionEn: 'Question population', table: true},
  direction: MONTHLY, notes: []};
const pack = {schema: TREND_PACK_SCHEMA, area: 'KKN', measures: ['population'], docs: {population}};
const BIRTHS = [{id: 'births', th: 'เกิด', en: 'Births', sign: 1}, {id: 'deaths', th: 'ตาย', en: 'Deaths', sign: -1}];
const MOVES = [{id: 'in', th: 'ย้ายเข้า', en: 'Moved in', sign: 1}, {id: 'out', th: 'ย้ายออก', en: 'Moved out', sign: -1}];
const docs = new Map([
  [contextFile('population', 'KKN'), contextDoc('population', pack)],
  [contextFile('population', 'TH'), contextDoc('population', {...pack, area: 'TH'})],
  [contextFile('births-deaths', 'KKN'), yearly('births-deaths', 2011, 2025, [['TH', 700000], ['KKN', 17000]], {parts: BIRTHS})],
  [contextFile('moves', 'KKN'), yearly('moves', 2021, 2025, [['KKN', 70000]], {parts: MOVES, unit: 'ครั้ง'})],
  [contextFile('employment', 'KKN'), yearly('employment', 2020, 2024, [['TH', 38000], ['KKN', 900]], {unit: 'พันคน'})],
  [contextFile('electricity-residential', 'KKN'), yearly('electricity-residential', 2018, 2023, [['TH', 45000], ['KKN', 800]], {unit: 'ล้านหน่วย'})],
]);
const names = {TH: 'ประเทศไทย', KKN: 'ขอนแก่น', 'KKN/D/4001': 'อำเภอเมืองขอนแก่น'};
const nameOf = a => names[a] || a;
const namesEn = {TH: 'Thailand', KKN: 'Khon Kaen', 'KKN/D/4001': 'Mueang Khon Kaen'};

test('files: the population pack follows the province, the other views are one file each; a district reads its province for them', () => {
  assert.equal(contextFile('population', 'KKN/D/4001'), `${AA_TREND}population-pack/KKN.json`);
  assert.equal(contextFile('population', 'TH'), `${AA_TREND}population-pack/TH.json`);
  assert.equal(contextFile('moves', 'KKN/D/4001'), `${AA_TREND}moves.json`);
  assert.deepEqual([readAt('population', 'KKN/D/4001'), readAt('births-deaths', 'KKN/D/4001'), readAt('employment', 'TH')], ['KKN/D/4001', 'KKN', 'TH']);
  assert.ok(validContext('population', contextDoc('population', pack)));
  assert.ok(!validContext('moves', contextDoc('population', pack)), 'a file must name the view’s measure');
  const defaults = ['population', 'births-deaths', 'moves', 'employment', 'electricity-residential', 'electricity-business'];
  assert.deepEqual(viewsAt('TH').map(v => v.id), defaults.filter(id => id !== 'moves'));
  assert.deepEqual(viewsAt('KKN/D/4001').map(v => v.id), defaults);
  assert.equal(viewFor('TH', 'moves').id, 'population', 'a view the place does not offer falls back to the population');
});

test('a district: its own population by month, the switch with six views, one source line', () => {
  const html = contextSection(docs, 'KKN/D/4001', {nameOf});
  assert.equal((html.match(/data-context-view=/g) || []).length, 6);
  assert.match(html, /data-context-view="population" aria-pressed="true"/);
  assert.match(text(html), /พื้นที่นี้เปลี่ยนไปอย่างไร/);
  assert.match(text(html), /อำเภอเมืองขอนแก่น · คนในทะเบียน: เฉลี่ย 12 เดือนล่าสุด/);
  assert.equal((html.match(/class="hint panel-foot ctx-source"/g) || []).length, 1);
  assert.match(text(html), /ที่มา: ทะเบียนราษฎร \(CityMETER production\) อ่าน .* ผ่าน CityMETER Administrative Area · หน่วย คน · ขอบเขตอำเภอและจังหวัดตามฐาน CityMETER/);
});

test('a district reading a province view says so; a flow is read part by part; each flow carries its own definition', () => {
  const births = contextSection(docs, 'KKN/D/4001', {view: 'births-deaths', nameOf});
  assert.match(text(births), /ข้อมูลระดับจังหวัด · ขอนแก่น/);
  assert.equal((births.match(/class="trend-summary" data-part=/g) || []).length, 2);
  assert.ok(!/class="hint trend-define"/.test(births), 'births and deaths need no definition line');
  const moves = contextSection(docs, 'KKN/D/4001', {view: 'moves', nameOf});
  assert.equal(moves.split('ย้ายเข้า ย้ายออก = การแจ้งย้ายตามทะเบียนบ้าน').length - 1, 2, 'under the chart and in the table');
  const jobs = contextSection(docs, 'KKN', {view: 'employment', nameOf});
  assert.match(text(jobs), /ค่าประมาณจากการสำรวจภาวะการทำงานของประชากร/);
  assert.match(text(jobs), /หน่วย พันคน · ขอบเขตจังหวัดตามฐาน CityMETER/);
  assert.doesNotMatch(text(jobs), /ข้อมูลระดับจังหวัด/, 'a province reads itself');
});

test('loading, failed and empty: the switch stays; no population file and nothing loading leaves the section out', () => {
  const file = contextFile('electricity-business', 'KKN');
  assert.match(text(contextSection(docs, 'KKN', {view: 'electricity-business', pending: new Set([file])})), /กำลังโหลด/);
  assert.match(text(contextSection(docs, 'KKN', {view: 'electricity-business', failed: new Set([file])})), /โหลดมุมมองนี้ไม่สำเร็จ/);
  const none = contextSection(docs, 'KKN', {view: 'electricity-business'});
  assert.match(text(none), /มุมมองนี้ไม่มีตัวเลขของพื้นที่นี้/);
  assert.equal((none.match(/data-context-view=/g) || []).length, 6, 'the switch back is always there');
  assert.equal(contextSection(new Map(), 'BKK', {}), '', 'a site without Administrative Area shows nothing');
  assert.match(text(contextSection(new Map(), 'BKK', {pending: new Set([contextFile('population', 'BKK')])})), /กำลังโหลด/);
});

test('English: the section speaks English and years are Christian era; the country offers no moves', () => {
  const en = contextSection(docs, 'KKN/D/4001', {view: 'births-deaths', lang: 'en', nameOf: a => namesEn[a] || a});
  assert.match(text(en), /How the area has changed/);
  assert.match(text(en), /Khon Kaen · province figures/);
  assert.ok(!/[ก-๙]/.test(text(en)), 'no Thai left in English');
  assert.match(text(en), /2025/);
  const country = contextSection(docs, 'TH', {nameOf});
  assert.ok(!country.includes('data-context-view="moves"'));
  assert.match(text(country), /ประเทศไทย/);
});
