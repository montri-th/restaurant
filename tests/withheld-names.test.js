/** No label of this page is a private person's name (scripts/withheld-names.json, scripts/person_names.py). */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isPerson, namesPerson} from './person-names.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), read = f => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const files = pattern => { const [dir, name] = [dirname(pattern), pattern.split('/').pop()]; return name.startsWith('*') ? readdirSync(join(ROOT, dir)).filter(f => f.endsWith(name.slice(1))).map(f => `${dir}/${f}`) : [pattern]; };
const BY = /โดย\s*\(?\s*(?:นางสาว|นาง|นาย|น\.\s?ส\.)\s*[เแโใไ]?[ก-ฮ]/;
/** [id, label] of every row of one field, as scripts/withhold-names.py#cells reads them. */
function* cells(doc, field) {
  const at = String(field.in || '').split('.').filter(Boolean).reduce((o, k) => o[k], doc);
  if (field.rows === 'columns') for (const [i, v] of at[field.name].entries()) yield [field.id ? at[field.id][i] : i, v];
  else if (field.rows === 'list') for (const [i, v] of at.entries()) yield [i, v];
  else for (const [k, r] of Object.entries(at)) if (!field.where || field.where[1].includes(r[field.where[0]])) yield [field.id === null || field.id === undefined ? (Array.isArray(at) ? null : k) : r[field.id], r[field.name]];
}

test('no label is the name of a private person, and the list of withheld rows never says who', () => {
  const cfg = read('scripts/withheld-names.json'), keep = new Set(cfg.keep);
  let n = 0;
  for (const field of cfg.fields) for (const f of files(field.file)) {
    assert.ok(existsSync(join(ROOT, f)), f);
    for (const [id, label] of cells(read(f), field)) {
      if (typeof label !== 'string' || !label || keep.has(label)) continue;
      n++;
      if (field.read === 'by') assert.ok(!BY.test(label), `${f} ${id}: says by whom`);
      else if (field.read !== 'listed') assert.ok(!namesPerson(label), `${f} ${id}: a private person's name`);
      const said = field.listed?.[id];
      if (said !== undefined) assert.equal(label, said === true ? field.label : said, `${f} ${id}`);
    }
  }
  assert.ok(n > 0, 'labels were read');
  for (const field of cfg.fields) for (const s of Object.values(field.listed || {})) if (s !== true) assert.ok(!namesPerson(s), 'the list itself names nobody');
  // what the rule must see, and what it must leave alone
  for (const s of ['นายเอก มั่นคง', 'นางแก้วตา ใจดี', 'น.ส.ไพลิน งามตา', 'นายสมมติ ตัวอย่าง', 'พ.ต.อ.สมมติ ตัวอย่าง', 'ว่าที่ร้อยตรีสมมติ ตัวอย่าง']) assert.ok(isPerson(s), s);
  for (const s of ['นางรอง', 'บริษัท นายเหมือง จำกัด', 'ร้านนายตัวอย่างข้าวมันไก่', 'ศ.ตัวอย่าง การค้า']) assert.ok(!namesPerson(s), s);
});
