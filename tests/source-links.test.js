/**
 * Where a record comes from, on the page: a link when there is one; the site's name and the reason when the page's own
 * address carries a contact detail (`<field>Site`, `<field>Withheld`; `{site, withheld}` in the register's table of
 * links). The outlet, the chain and the company never disappear.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, readJSON} from './helpers.js';
import {sourceLink, renderBrandHead} from '../js/panel.js';
import {renderCompany, renderOutlet} from '../js/register-panel.js';
import {buildChainIndex} from '../js/chains.js';
import {brandKey} from '../js/model.js';

const REASON = 'ไม่แสดงลิงก์ เพราะที่อยู่ของหน้านั้นมีข้อมูลติดต่อ';

test('a withheld source shows the site and the reason, never a dead link', () => {
  const html = sourceLink({web: '', webSite: 'example.org', webWithheld: 'line_id'}, 'web', 'เว็บของบริษัท');
  assert.ok(html.includes('example.org') && html.includes(REASON) && !html.includes('<a '));
  assert.match(sourceLink({web: 'https://example.org/a'}, 'web', 'เว็บของบริษัท', 'btn'), /<a class="btn" href="https:\/\/example\.org\/a"/);
  assert.equal(sourceLink({web: ''}, 'web', 'เว็บของบริษัท'), '');
});

test('every outlet whose source link is withheld stays, with its status and date, and its page names the site once', () => {
  const {register} = load(), raw = readJSON('data/chains.json');
  const held = register.outlets.filter(o => o.sourceSite);
  assert.equal(held.length, raw.cols.src.filter(i => i >= 0 && typeof raw.urls[i] !== 'string').length);
  assert.ok(held.length > 0);
  for (const o of held) {
    assert.equal(o.source, '', o.id);
    assert.ok(o.status && /^\d{4}-\d\d-\d\d$/.test(o.checked), o.id);
    const html = renderOutlet({reg: register, outlet: o});
    assert.equal(html.split(`>${o.sourceSite}<`).length - 1, 1, `${o.id} names its site once`);
    assert.ok(html.includes(REASON) && !html.includes('ทะเบียนวิจัย (ภายใน)'), o.id);
  }
  // An outlet the register gives no page still says so.
  const none = register.outlets.find(o => !o.source && !o.sourceSite);
  if (none) assert.ok(renderOutlet({reg: register, outlet: none}).includes('ทะเบียนวิจัย (ภายใน)'));
});

test('a chain and a company whose site is withheld name it; another site of the chain that has a link still wins', () => {
  const {data, register} = load();
  const chains = buildChainIndex({rows: data.rows, brands: data.brands, register});
  const site = register.brands.filter(b => b.webSite);
  assert.ok(site.length > 0);
  let named = 0, linked = 0;
  for (const b of site) {
    const chain = chains.byKey.get(b.id);
    assert.ok(chain, b.id);
    const html = renderBrandHead({chain, rows: data.rows.filter(r => r.brand && brandKey(r) === b.id)});
    const other = chain.candidates?.[0]?.source;
    if (other) { linked++; assert.ok(html.includes('เว็บของเครือ') && !html.includes(REASON), b.id); }
    else { named++; assert.ok(html.includes(`>${b.webSite}<`) && html.includes(REASON) && !html.includes('เว็บของเครือ'), b.id); }
  }
  assert.ok(named > 0, `${named} named, ${linked} with another link`);
  for (const company of register.companies.filter(c => c.webSite)) {
    const html = renderCompany({reg: register, company, chains: [], rows: [], withPoint: 0});
    assert.ok(html.includes(`>${company.webSite}<`) && html.includes(REASON), company.id);
  }
});
