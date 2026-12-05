/**
 * Brand profiles on a chain's page (0.14.0; owner 2026-12-05 11:32 and 15:30): the build keeps display fields only —
 * no sheet links, notes or row ids, values outside the vocabulary dropped, brands without outlets on the page left
 * out — and the card draws every option of a field with the brand's value filled, an empty field as “ไม่มีข้อมูล”,
 * and ends with its own dataset · source · date · boundary line. The fixture dump is synthetic (no research text).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {renderBrandProfile, strip, STRIPS} from '../js/brand-profile.js';
import {registerDictionary, translate} from '../js/shell/i18n.js';
import RESTAURANT_EN from '../js/lang-en.js';

const build = () => {
  const out = join(mkdtempSync(join(tmpdir(), 'bp-')), 'brand-profiles.json');
  const log = JSON.parse(execFileSync('python3', ['-I', 'scripts/build-brand-profiles.py', '--chain-dump', 'tests/fixtures/brand-profile-dump',
    '--chains', 'data/chains.json', '--out', out]).toString());
  return {log, data: JSON.parse(readFileSync(out, 'utf-8')), raw: readFileSync(out, 'utf-8')};
};

test('the build keeps display fields only and drops what the vocabulary does not know', () => {
  const {log, data, raw} = build();
  assert.equal(log.status, 'ok');
  assert.deepEqual(log.skippedNoOutlets, ['NO-SUCH-BRAND']);
  assert.ok(log.droppedValues.includes('BH-0013-03 unit=ต่อถ้วย'));
  for (const bad of ['docs.google.com', 'drive.google.com', 'internal note', 'YCL-1', 'สาขา A']) assert.ok(!raw.includes(bad), bad);
  const p = data.brands['RBR-cafe_amazon'];
  assert.deepEqual(p.hero.map(h => h.rank), [1, 2, 3]);
  assert.equal(p.hero[2].price, null);
  assert.deepEqual(p.alternatives, ['R5BR-th-mixue']);
  assert.equal(p.fit.th, 'ปั๊มที่เข้าถึงง่าย');
  assert.deepEqual(p.boundary, {samples: 2, provinces: 2});
  assert.equal(p.review.ratingMin, 4);
});

test('a strip fills the brand\'s value; an empty field is one dashed box, never a zero', () => {
  const on = strip('มากับใคร', STRIPS.PARTY, ['group']);
  assert.equal((on.match(/bp-step on/g) || []).length, 1);
  const none = strip('อยู่ในร้าน (นาที)', STRIPS.DWELL, []);
  assert.ok(none.includes('bp-none') && none.includes('ไม่มีข้อมูล') && !none.includes('bp-step'));
  const all = strip('ช่วงคนมามาก (น.)', STRIPS.DAY, ['all_day'], {allOn: true, caption: 'ทั้งวัน'});
  assert.equal((all.match(/bp-step on/g) || []).length, 5);
});

test('the card answers the five questions and ends with its own provenance line', () => {
  const {data} = build();
  const html = renderBrandProfile(data.brands['RBR-cafe_amazon'], {meta: data.meta});
  for (const h of ['ลูกค้ามองแบรนด์นี้อย่างไร', 'เมนูเด่นและราคา', 'บรรยากาศและการซื้อ', 'รีวิวไปทางไหน', 'ลูกค้าหลักและโอกาส', 'ทำเลที่น่าจะเข้ากัน', 'รายละเอียดและหลักฐาน']) assert.ok(html.includes(h), h);
  assert.ok(html.includes('ราคาเดลิเวอรี'), 'a delivery price says so');
  assert.ok(html.includes('ไม่ระบุราคา'), 'a missing price stays missing');
  assert.match(html, /ชุดข้อมูล .+ · .*แหล่ง .+ · .*ตรวจ .+ · .*ขอบเขต สาขาตัวอย่าง 2 แห่งใน 2 จังหวัด/s);
  assert.ok(!/ตั้งอยู่ใน|ยอดขาย/.test(html));
});

test('English words for the card', () => {
  registerDictionary(RESTAURANT_EN);
  assert.equal(translate('ลูกค้ามองแบรนด์นี้อย่างไร'), 'How customers see this brand');
  assert.equal(translate('ความมั่นใจปานกลาง'), 'Confidence medium');
  assert.equal(translate('บาท/แก้ว'), 'baht per cup');
});
