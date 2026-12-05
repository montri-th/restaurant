/**
 * A chain's brand profile (2026-12-05), under the chain's head: how consumers see the brand — the selling point and
 * whom it aims at, hero items with their prices, inside and outside the shop, rating and review direction, the main
 * customers and when they come, and the locations that may suit it (a hypothesis). Owner 2026-12-05 11:32 (the five
 * questions) and 15:30 (“ถ้าเป็น user facing นี้ text ยาวไป … อาจต้องปรับ visual”): visual first. Every option of a
 * field is drawn and the brand's value filled, so two chains compare at a glance; an empty field is one dashed box
 * “ไม่มีข้อมูล”, never a zero and never “none of these”. The long research text sits behind “รายละเอียดและหลักฐาน”.
 * The section ends with its own dataset · source · date · boundary line (AGENTS.md, 0.3.1).
 *
 * Pure: HTML strings only. Data: data/brand-profiles.json (scripts/build-brand-profiles.py); `altHTML` is the chain
 * chips of the alternatives, rendered by the caller (js/panel.js#chainChips) so a chip opens that chain's page.
 */
import {esc, num, dec, heading, thaiDate} from './panel.js';
import {LANG} from './shell/i18n.js';

export const G_LABELS = {G01: 'ครอบครัวมีเด็กเล็ก', G02: 'นักเรียน นักศึกษา วัยรุ่น', G03: 'คนทำงานออฟฟิศ', G04: 'คนอยู่ใกล้',
  G05: 'ผู้สูงอายุ', G06: 'คนเดินทางผ่าน', G07: 'นักท่องเที่ยว', G08: 'ผู้ป่วยและญาติ', G09: 'คนรักสุขภาพ',
  G10: 'เจ้าของสัตว์เลี้ยง', G11: 'คนออกมาสังสรรค์', G12: 'ลูกค้าองค์กร'};
export const N_LABELS = {N01: 'ซื้อของเข้าบ้าน', N02: 'แวะซื้อเร็ว', N03: 'กินมื้อหลัก', N04: 'ของว่าง เครื่องดื่ม ของหวาน',
  N05: 'นัดพบสังสรรค์', N06: 'พาเด็กมาเล่น', N07: 'ดูแลตัวเอง', N08: 'ออกกำลังกาย', N09: 'ทำธุระ', N10: 'ซื้อของเฉพาะทาง',
  N11: 'บันเทิง', N12: 'ดูแลสัตว์เลี้ยง', N13: 'ดูแลรถ'};
const FORMAT = {kiosk: 'คีออสก์', takeaway_counter: 'เคาน์เตอร์ซื้อกลับ', cafe_seated: 'คาเฟ่มีที่นั่ง', qsr_seated: 'ฟาสต์ฟู้ดมีที่นั่ง',
  casual_dining: 'ร้านนั่งทาน', buffet: 'บุฟเฟต์', drive_thru: 'ไดรฟ์ทรู', food_court_stall: 'ร้านในศูนย์อาหาร', cart: 'รถเข็น',
  delivery_only: 'เดลิเวอรีอย่างเดียว'};
const LOC = {mall: 'ห้าง', community_mall: 'คอมมูนิตี้มอลล์', hypermarket: 'ไฮเปอร์มาร์เก็ต', gas_station: 'ปั๊มน้ำมัน',
  office_building: 'อาคารสำนักงาน', transit_station: 'สถานีขนส่ง', airport: 'สนามบิน', hospital: 'โรงพยาบาล',
  university: 'มหาวิทยาลัย', tourist_area: 'แหล่งท่องเที่ยว', street_standalone: 'ริมถนน', market: 'ตลาด',
  residential: 'ย่านที่อยู่อาศัย', other: 'อื่น ๆ'};
const BASIS = {stated: 'แบรนด์บอกเอง', observed: 'เห็นจากหน้าร้านและหน้าสาขา', review: 'สรุปจากรีวิว'};
const CONF = {high: 'สูง', medium: 'ปานกลาง', low: 'ต่ำ'};
const PRICE_POS = {value: 'ราคาประหยัด', mid: 'ราคากลาง', premium: 'ราคาสูง'};
const UNIT = {'ต่อแก้ว': 'แก้ว', 'ต่อชิ้น': 'ชิ้น', 'ต่อชาม': 'ชาม', 'ต่อจาน': 'จาน', 'ต่อชุด': 'ชุด', 'ต่อถาด': 'ถาด', 'ต่อกล่อง': 'กล่อง', 'ต่อรายการ': 'ที่'};

/* Every option, in its natural order. [key, label, sub-label]. */
const BAND = [['P1', '≤100'], ['P2', '≤200'], ['P3', '≤300'], ['P4', '≤500'], ['P5', '≤1,000'], ['P6', '>1,000']];
const DWELL = [['grab_and_go', 'ซื้อแล้วไป', '≤15'], ['short_stay', 'นั่งสั้น', '15–45'], ['sit_down', 'นั่งทาน', '45–90'], ['long_stay', 'นั่งนาน', '>90']];
const CHANNEL = [['dine_in', 'ทานที่ร้าน'], ['takeaway', 'ซื้อกลับ'], ['drive_thru', 'ไดรฟ์ทรู'], ['delivery_app', 'เดลิเวอรี'], ['own_app', 'แอปร้าน']];
const REVIEW = [['mostly_negative', 'ส่วนใหญ่ติ'], ['mixed', 'ชมและติพอกัน'], ['mostly_positive', 'ส่วนใหญ่ชม']];
const DAY = [['breakfast', 'เช้า', '6–10'], ['lunch', 'กลางวัน', '11–13'], ['afternoon', 'บ่าย', '14–16'], ['dinner', 'เย็น', '17–20'], ['late_night', 'ดึก', '21–23']];
const PARTY = [['solo', 'คนเดียว'], ['pair', 'สองคน'], ['family', 'ครอบครัว'], ['group', 'กลุ่ม']];
export const STRIPS = {BAND, DWELL, CHANNEL, REVIEW, DAY, PARTY};

const EN = () => LANG === 'en';
/** Research text: the English short field on an English page when the sheet has one, else the Thai as written. */
const said = (th, en) => (EN() && en ? esc(en) : th ? (EN() ? `<span lang="th" translate="no">${esc(th)}</span>` : esc(th)) : '');
const tag = (text, cls = '') => (text ? `<span class="bp-tag${cls ? ` ${cls}` : ''}">${esc(text)}</span>` : '');
const basisTag = b => tag(BASIS[b] || '');
const NONE = '<div class="bp-none">ไม่มีข้อมูล</div>';

/** One row: a label and every option of the field, the brand's value(s) filled. */
export function strip(label, steps, selected = [], {mono = false, allOn = false, caption = ''} = {}) {
  const sel = new Set(selected);
  const missing = !allOn && !steps.some(([k]) => sel.has(k));
  const chosen = steps.filter(([k]) => allOn || sel.has(k)).map(([, l, s]) => (s ? `${l} ${s}` : l));
  const cells = steps.map(([k, l, s]) => `<li class="bp-step${allOn || sel.has(k) ? ' on' : ''}"><span${mono ? ' class="data-number"' : ''}>${esc(l)}</span>${s ? `<small class="data-number">${esc(s)}</small>` : ''}</li>`).join('');
  const body = missing ? NONE
    : `<span class="sr-only">${esc([caption, ...chosen].filter(Boolean).join(' · '))}</span><ol class="bp-steps" style="--bp-n:${steps.length}" aria-hidden="true">${cells}</ol>${caption ? `<span class="hint bp-cap">${esc(caption)}</span>` : ''}`;
  // Five or six options take the whole width under their label: at 390 px a step beside the label is ~42 px, too narrow for “≤1,000”.
  return `<div class="bp-strip${steps.length >= 5 ? ' wide' : ''}"><span class="bp-lbl">${esc(label)}</span><div class="bp-strip-body">${body}</div></div>`;
}

function chips(list, labels = null, on = new Set(), en = null) {
  if (!list?.length) return '<span class="hint">ไม่มีข้อมูล</span>';
  return `<ul class="bp-chips">${list.map((v, i) => {
    const text = labels ? esc(labels[v] || v) : said(v, en?.[i]);
    return `<li class="bp-chip${on.has(v) ? ' on' : ''}">${text}</li>`;
  }).join('')}</ul>`;
}

const row = (label, body) => `<div class="bp-row"><span class="bp-lbl">${esc(label)}</span>${body}</div>`;

function heroTiles(hero) {
  if (!hero?.length) return NONE;
  return `<ol class="bp-tiles">${hero.slice(0, 5).map(h => {
    const unit = UNIT[h.unit] || (h.unit || '').replace(/^ต่อ/, '');
    const price = h.price != null ? `<span class="bp-price data-number">${num(h.price)}</span><span class="hint">บาท${unit ? `/${esc(unit)}` : ''}</span>` : '<span class="hint">ไม่ระบุราคา</span>';
    const name = EN() && h.nameEn ? esc(h.nameEn) : `<span${EN() ? ' lang="th" translate="no"' : ''}>${esc(h.name)}</span>`;
    return `<li class="bp-tile">${price}<span class="bp-item">${name}</span>${h.channel === 'delivery' ? tag('ราคาเดลิเวอรี') : ''}</li>`;
  }).join('')}</ol>`;
}

function samplesGrid(samples) {
  if (!samples?.length) return '<span class="hint">ไม่มีข้อมูล</span>';
  return `<ul class="bp-samples">${samples.map(s => `<li><span class="hint">${esc(LOC[s.type] || 'ไม่ระบุทำเล')}${s.province ? ` · ${esc(s.province)}` : ''}</span>` +
    `<span><b class="data-number">${s.rating != null ? dec(s.rating) : '—'}</b> <span class="hint">${s.reviews != null ? `${num(s.reviews)} รีวิว` : 'ไม่มีจำนวนรีวิว'}</span></span></li>`).join('')}</ul>`;
}

function details(p) {
  const facts = [['ในร้าน', p.inside?.th], ['นอกร้าน', p.outside?.th], ['ต่างกันตามทำเล', p.differences],
    ['ตั้งใจกับที่เห็นจริง', p.customers?.vsTarget], ['สมาชิก', p.loyalty]]
    .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v ? said(v) : 'ไม่มีข้อมูล'}</dd>`).join('');
  const hero = (p.hero || []).map(h => `<li>${said(h.name, h.nameEn)}${h.size ? ` · ${said(h.size)}` : ''}${h.channel ? ` · ${h.channel === 'delivery' ? 'ราคาเดลิเวอรี' : h.channel === 'both' ? 'ราคาหน้าร้านและเดลิเวอรี' : 'ราคาหน้าร้าน'}` : ''}${h.on ? ` · ${esc(thaiDate(h.on))}` : ''}</li>`).join('');
  return `<details class="bp-more"><summary>รายละเอียดและหลักฐาน</summary><dl class="bp-facts">${facts}` +
    `<dt>เมนูเด่น</dt><dd>${hero ? `<ul class="bp-plain">${hero}</ul>` : 'ไม่มีข้อมูล'}</dd>` +
    `<dt>สาขาตัวอย่าง</dt><dd>${samplesGrid(p.samples)}</dd></dl></details>`;
}

/** The provenance line of the section: dataset · source · date · boundary, and the one clause that defines the unit. */
export function profileProvenance(p, meta = {}) {
  const hosts = (p.sources || []).slice(0, 4).join(' · ') || 'ไม่ระบุ';
  const b = p.boundary || {};
  const where = b.samples ? `สาขาตัวอย่าง ${num(b.samples)} แห่งใน ${num(b.provinces || 0)} จังหวัด` : 'ไม่มีสาขาตัวอย่าง';
  return `<p class="hint panel-foot provenance"><span>ชุดข้อมูล ${esc(meta.dataset || 'โปรไฟล์การรับรู้แบรนด์ร้านอาหารเครือ')}</span> · <span>แหล่ง ${esc(hosts)}</span> · ` +
    `<span>ตรวจ ${esc(p.checkedOn ? thaiDate(p.checkedOn) : '—')}</span> · <span>ขอบเขต ${esc(where)}</span><br>โปรไฟล์ = หน้าแบรนด์ เมนู และรีวิวล่าสุดของสาขาตัวอย่าง</p>`;
}

export function renderBrandProfile(p, {meta = {}, altHTML = ''} = {}) {
  if (!p) return '';
  const intended = new Set(p.intended || []);
  const c = p.customers || {}, r = p.review || {};
  const allDay = (c.dayparts || []).includes('all_day');
  const rating = r.ratingMin != null ? (r.ratingMin === r.ratingMax ? dec(r.ratingMin) : `${dec(r.ratingMin)}–${dec(r.ratingMax)}`) : '—';
  const pos = PRICE_POS[p.pricePosition] || '';
  const tagsIn = EN() && p.inside?.tagsEn?.length ? p.inside.tagsEn : p.inside?.tags || [];
  const tagsOut = EN() && p.outside?.tagsEn?.length ? p.outside.tagsEn : p.outside?.tags || [];
  const fit = said(p.fit?.th, p.fit?.en);
  return `<section class="panel-section bp" aria-label="ภาพแบรนด์ในสายตาลูกค้า">
    <div class="section-heading"><h3>ลูกค้ามองแบรนด์นี้อย่างไร</h3>${p.confidence ? tag(`ความมั่นใจ${CONF[p.confidence]}`) : ''}</div>
    ${p.promise?.th || p.promise?.short ? `<p class="bp-promise">${said(p.promise.short || p.promise.th, p.promise.en)} ${basisTag(p.promise.basis)}</p>` : NONE}
    ${row('ตั้งใจดึง', chips(p.intended, G_LABELS))}
  </section>
  <section class="panel-section bp">
    <div class="section-heading">${heading('price', 'เมนูเด่นและราคา')}</div>
    ${heroTiles(p.hero)}
    ${strip('จ่ายต่อคน (บาท)', BAND, p.band ? [p.band] : [], {mono: true, caption: pos})}
  </section>
  <section class="panel-section bp">
    <div class="section-heading">${heading('building', 'บรรยากาศและการซื้อ')}${basisTag(p.atmosphereBasis)}</div>
    ${tagsIn.length ? row('ในร้าน', chips(tagsIn)) : ''}${tagsOut.length ? row('นอกร้าน', chips(tagsOut)) : ''}
    ${row('รูปแบบร้าน', chips(p.formats, FORMAT))}
    ${strip('อยู่ในร้าน (นาที)', DWELL, p.dwell)}
    ${strip('ซื้อได้ทาง', CHANNEL, p.channels)}
  </section>
  <section class="panel-section bp">
    <div class="section-heading"><h3>รีวิวไปทางไหน</h3>${tag('สรุปจากรีวิว')}</div>
    <p class="bp-rating"><b class="data-number">${rating}</b> <span class="hint">ดาว · ${num(p.boundary?.samples || 0)} สาขาตัวอย่าง</span></p>
    ${strip('ทิศทาง', REVIEW, r.direction ? [r.direction] : [])}
    ${row('ชม', chips(r.praise, null, new Set(), EN() ? r.praiseEn : null))}
    ${row('ติ', chips(r.complaint, null, new Set(), EN() ? r.complaintEn : null))}
  </section>
  <section class="panel-section bp">
    <div class="section-heading"><h3>ลูกค้าหลักและโอกาส</h3>${basisTag(c.basis)}</div>
    ${strip('ช่วงคนมามาก (น.)', DAY, c.dayparts, {allOn: allDay, caption: allDay ? 'ทั้งวัน' : ''})}
    ${strip('มากับใคร', PARTY, c.party)}
    ${row('ลูกค้าที่เห็น', `<div class="bp-cell">${chips(c.groups, G_LABELS, intended)}${(c.groups || []).some(g => intended.has(g)) ? '<span class="hint">ป้ายทึบ = ตรงกับที่แบรนด์ตั้งใจดึง</span>' : ''}</div>`)}
    ${row('มาเพื่อ', chips(c.occasions, N_LABELS))}
  </section>
  <section class="panel-section bp">
    <div class="section-heading">${heading('place', 'ทำเลที่น่าจะเข้ากัน')}${tag('สมมติฐาน')}</div>
    ${fit ? `<p class="bp-fit">${fit}</p>` : NONE}
    ${altHTML ? row('ร้านทางเลือก', altHTML) : ''}
  </section>
  ${details(p)}
  ${profileProvenance(p, meta)}`;
}
