/**
 * How the area has changed (time-series plan TS-68, at the owner's request): the context files CityMETER Administrative
 * Area publishes on the same Pages site, read with the shared trend module (citymeter-shell, js/shell/trend.js) the way
 * every demo reads a series. Context for the place, never a figure about a centre or a neighbourhood: the files count
 * people in the civil register, births, deaths and registered moves, people employed (a survey estimate), electricity
 * sold to homes and businesses, and doctors and nurses counted by the health-resource survey. The module is shared
 * byte for byte by eight demos, and the health views are opt-in.
 *
 * One chart at a time behind a switch, each view its own file and unit (never two series on one axis):
 *   population               population-pack/<PROVINCE>.json → `population`  the place itself (district, province or
 *                            country) by month, against the area above it
 *   births-deaths            births-deaths.json            the province by year from 2011, a flow read part by part
 *   moves                    moves.json                    the province by year from 2012 (no national figure: moves
 *                            between provinces cancel out)
 *   employment               employment.json               the province by year, the mean of four quarters of the
 *                            labour force survey (thousand people, an estimate)
 *   electricity-residential  electricity-residential.json  the province by year (GWh, PEA and MEA)
 *   electricity-business     electricity-business.json     the same for businesses
 *   health-doctors            health-doctors.json           the country and provinces by year, 2015–2024
 *   health-nurses             health-nurses.json            the same years, with a definition break in 2022
 *   health-latest             health-latest.json            optional totals from the latest report at each facility
 * A district reads its own population and latest facility reports when available. Other measures read its province.
 * A view still loading or that could not be loaded says so, and the switch stays.
 */
import {chartHtml, tableHtml, chipsHtml, chipsOf, readings, dateLabel, spanLabel, numberText, isMeasured, trendFromPack, TREND_SCHEMA} from './shell/trend.js';

/** Where Administrative Area publishes its trend files, relative to this page as every data fetch is. */
export const AA_TREND = '../administrativearea/data/trend/';

/** The views in switch order: the measure id the file must carry, the switch label and the unit (th, en). */
export const CONTEXT_VIEWS = Object.freeze([
  {id: 'population', label: ['คนในทะเบียน', 'Population'], unit: ['คน', 'people']},
  {id: 'births-deaths', label: ['เกิดและตาย', 'Births and deaths'], unit: ['คน', 'people']},
  {id: 'moves', label: ['ย้ายเข้าและออก', 'Moves in and out'], unit: ['ครั้ง', 'moves']},
  {id: 'employment', label: ['ผู้มีงานทำ', 'People employed'], unit: ['พันคน', 'thousand people']},
  {id: 'electricity-residential', label: ['ไฟฟ้าบ้าน', 'Electricity, homes'], unit: ['ล้านหน่วย', 'GWh']},
  {id: 'electricity-business', label: ['ไฟฟ้ากิจการ', 'Electricity, businesses'], unit: ['ล้านหน่วย', 'GWh']},
  {id: 'health-doctors', label: ['แพทย์', 'Doctors'], unit: ['คน', 'people'], extra: true,
    caveat: ['นับจากหน่วยบริการที่ตอบแบบสำรวจทรัพยากรสาธารณสุข ไม่ใช่ทะเบียนแพทย์ทั้งหมด จำนวนขึ้นลงตามจำนวนหน่วยที่ตอบด้วย',
      'Counted from the service units that answered the health-resource survey, not every registered doctor; the count moves with how many units answered']},
  {id: 'health-nurses', label: ['พยาบาล', 'Nurses'], unit: ['คน', 'people'], extra: true,
    caveat: ['นับจากหน่วยบริการที่ตอบแบบสำรวจทรัพยากรสาธารณสุข ไม่ใช่ทะเบียนพยาบาลทั้งหมด ตั้งแต่ปี 2565 ต้นทางรวมพยาบาลเทคนิค',
      'Counted from the service units that answered the health-resource survey, not every registered nurse; from 2022 the source counts technical nurses too']},
]);

/** The line under a view's chart and in its table that says what is counted (a definition, not a caveat). */
const DEFINE = Object.freeze({
  moves: {th: 'ย้ายเข้า ย้ายออก = การแจ้งย้ายตามทะเบียนบ้าน ไม่ใช่จำนวนคนที่อยู่จริง', en: 'Moved in, moved out = moves notified to house registers, not the people who live there'},
  employment: {th: 'ค่าประมาณจากการสำรวจภาวะการทำงานของประชากร ไม่ใช่การนับทุกคน', en: 'An estimate from the Labour Force Survey, not a count of everyone'},
});

/** The source each view names in the section's one source line (with the date the file was read). */
const HEALTH_SOURCE = ['สำนักงานปลัดกระทรวงสาธารณสุข (รายงานทรัพยากรสาธารณสุข)',
  'Office of the Permanent Secretary, Ministry of Public Health (health-resource reports)'];
const HEALTH_LATEST = Object.freeze({
  'health-doctors': {coverage: 'withDoctors', counts: [
    ['doctorsFullTime', 'แพทย์เต็มเวลา', 'Full-time doctors'],
    ['doctorsPartTime', 'ไม่เต็มเวลา', 'Part-time doctors'],
  ], overlap: [' (อาจนับซ้ำข้ามแห่ง)', ' (a doctor may be counted at more than one facility)']},
  'health-nurses': {coverage: 'withNurses', counts: [
    ['registeredNurses', 'พยาบาลวิชาชีพ', 'Registered nurses'],
  ], overlap: ['', '']},
});
const HEALTH_LATEST_SCHEMA = 'citymeter-health-latest/1';
const REPORT_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const SOURCE = Object.freeze({
  population: ['ทะเบียนราษฎร (CityMETER production)', 'civil register (CityMETER production)'],
  'births-deaths': ['กรมการปกครอง ผ่านสำนักงานสถิติแห่งชาติ', 'Department of Provincial Administration via the National Statistical Office'],
  moves: ['กรมการปกครอง ผ่านสำนักงานสถิติแห่งชาติ', 'Department of Provincial Administration via the National Statistical Office'],
  employment: ['สำนักงานสถิติแห่งชาติ การสำรวจภาวะการทำงานของประชากร', 'National Statistical Office, Labour Force Survey'],
  'electricity-residential': ['สำนักงานปลัดกระทรวงพลังงาน ฐาน กฟภ. และ กฟน.', 'Ministry of Energy, PEA and MEA figures'],
  'electricity-business': ['สำนักงานปลัดกระทรวงพลังงาน ฐาน กฟภ. และ กฟน.', 'Ministry of Energy, PEA and MEA figures'],
  'health-doctors': HEALTH_SOURCE,
  'health-nurses': HEALTH_SOURCE,
});

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/** The province of a place: TH for the country, else the code before the first slash (`KKN/D/4001` → KKN). */
export const provinceOf = at => (!at || at === 'TH' ? 'TH' : String(at).split('/')[0]);
/** The file of a view: the population pack follows the province, every other view is one file. */
export const contextFile = (view, at) => (view === 'population' ? `${AA_TREND}population-pack/${provinceOf(at)}.json` : `${AA_TREND}${view}.json`);
/** The optional facility totals shared by the two workforce views. Other views never request it. */
export const healthLatestFile = view => (Object.hasOwn(HEALTH_LATEST, view) ? contextFile('health-latest') : '');
/** The address a view reads: the place itself for the population, its province for the rest (the country stays the country). */
export const readAt = (view, at) => (view === 'population' ? (at || 'TH') : provinceOf(at));
/** The trend file inside what was loaded: the population pack holds five measures (citymeter-trend-pack/1); this view reads `population`. */
export const contextDoc = (view, json) => (view === 'population' ? trendFromPack(json, 'population') : json);
/** A file is usable when it has the expected contract and area map. */
export function validContext(view, doc) {
  if (!doc?.areas || typeof doc.areas !== 'object' || Array.isArray(doc.areas)) return false;
  if (view === 'health-latest') return doc.schema === HEALTH_LATEST_SCHEMA;
  return doc.schema === TREND_SCHEMA && doc.measure?.id === view;
}

const has = (doc, at) => (doc?.areas?.[at] || []).some(p => isMeasured(p[2]));
/** The views a place offers, including only requested extras. Registered moves have no national figure. */
export const viewsAt = (at, extra = []) => CONTEXT_VIEWS.filter(v =>
  (!v.extra || extra.includes(v.id)) && !(v.id === 'moves' && provinceOf(at) === 'TH'));
/** The view on show: the reader's choice where the place offers it, else the population. */
export function viewFor(at, id, extra = []) {
  const views = viewsAt(at, extra);
  return views.find(v => v.id === id) || views[0];
}
/** The reader's chip where the place offers it, else ten years where the file holds them, else everything. */
export function chipFor(doc, at, chip) {
  const ids = chipsOf(doc, at);
  if (chip && ids.includes(chip)) return chip;
  return ids.includes('10y') ? '10y' : 'all';
}

/** The level a view reads at a place, said above the chart: “อำเภอ…”, “ระดับจังหวัด…”, “ประเทศไทย”. */
function levelLine(view, at, nameOf, e) {
  const where = readAt(view, at);
  if (where === 'TH') return e ? 'Thailand' : 'ประเทศไทย';
  const name = nameOf(where);
  if (where.includes('/D/')) return name;
  return at.includes('/D/') ? (e ? `${name} · province figures` : `ข้อมูลระดับจังหวัด · ${name}`) : name;
}

function healthLatestReading(docs, view, at, lang, nameOf) {
  const file = healthLatestFile(view);
  if (!file) return null;
  const doc = docs.get(file);
  if (!validContext('health-latest', doc)) return null;
  const district = at.includes('/D/');
  const local = district && Object.hasOwn(doc.areas, at);
  const where = local ? at : provinceOf(at);
  if (!Object.hasOwn(doc.areas, where)) return null;
  const area = doc.areas[where];
  if (!area || typeof area !== 'object' || Array.isArray(area)) return null;

  const e = lang === 'en';
  const {coverage, counts, overlap} = HEALTH_LATEST[view];
  const hasCount = value => Number.isSafeInteger(value) && value >= 0;
  const people = value => `${numberText(value, lang)} ${e ? (value === 1 ? 'person' : 'people') : 'คน'}`;
  const unitCount = value => `${numberText(value, lang)} ${e ? (value === 1 ? 'unit' : 'units') : 'แห่ง'}`;
  const {snapFrom, snapTo} = area;
  const period = REPORT_MONTH.test(snapFrom) && REPORT_MONTH.test(snapTo) && snapFrom <= snapTo
    ? spanLabel(snapFrom, snapTo, lang)
    : (e ? 'No dates reported' : 'ไม่มีวันที่ของรอบ');
  const reported = area[coverage];
  const units = e ? (reported === 1 ? 'facility with data' : 'facilities with data')
    : (view === 'health-doctors' ? 'แห่งที่มีตัวเลข' : 'แห่ง');
  const coverageText = hasCount(reported)
    ? `${e ? 'from' : 'รวมจาก'} ${local ? unitCount(reported) : `${numberText(reported, lang)} ${units}`}`
    : (e ? 'Reporting facility count unavailable' : 'ไม่ทราบจำนวนหน่วยบริการที่มีตัวเลข');
  const workforce = counts.map(([key, th, en]) => {
    const value = area[key];
    const count = hasCount(value) ? people(value) : (e ? 'No data' : 'ไม่มีข้อมูล');
    return `${e ? en : th} ${count}`;
  });
  const {technicalNurses, withTechnicalNurses} = area;
  if (view === 'health-nurses' && hasCount(technicalNurses) && hasCount(withTechnicalNurses) && withTechnicalNurses > 0) {
    workforce.push(e
      ? `Technical nurses ${people(technicalNurses)} (from ${unitCount(withTechnicalNurses)} whose reports show this row)`
      : `พยาบาลเทคนิค ${people(technicalNurses)} (จาก ${unitCount(withTechnicalNurses)}ที่หน้าแสดงแถวนี้)`);
  }
  const title = e ? 'Latest reports from service units' : 'รอบล่าสุดที่หน่วยบริการรายงาน';
  const scope = local ? (e ? 'This district' : 'อำเภอนี้') : (district ? levelLine(view, at, nameOf, e) : '');
  const details = [scope, coverageText, `${e ? 'reporting months' : 'รอบ'} ${period}`].filter(Boolean).join(' · ');
  const note = e
    ? 'Report dates vary by facility. These totals cannot be compared as a single year in the annual chart.'
    : 'วันที่ของรอบต่างกันตามแห่ง ยอดนี้เทียบเป็นปีเดียวกับกราฟรายปีไม่ได้';
  const label = e ? 'Source for latest reports' : 'ที่มารอบล่าสุด';
  const rawSourceName = e ? doc.source?.nameEn : doc.source?.name;
  const sourceName = typeof rawSourceName === 'string' && rawSourceName.trim()
    ? rawSourceName : (e ? 'Facility reports' : 'รายงานรายสถานพยาบาล');
  const retrieved = dateLabel(doc.source?.retrievedAt, lang);
  return {
    html: `<p class="hint ctx-health-latest">${esc(`${title} (${details}): ${workforce.join(' · ')}${overlap[e ? 1 : 0]}${e ? '. ' : ' · '}${note}`)}</p>`,
    source: `${label}: ${sourceName}${retrieved ? ` ${e ? 'read' : 'อ่าน'} ${retrieved}` : ''}`,
  };
}

/**
 * The section of a place (`at` = TH, a province code or `<PROVINCE>/D/<district>`): heading, the switch of views, the
 * view's question, sentence(s), chart, badge(s), the table behind “ดูเป็นตาราง”, the range chips, and one source line.
 * `docs` = Map(file → trend file) of the files loaded so far; `pending` and `failed` = sets of files. `heading` draws the
 * page's own section heading (title, hint) so the section reads as the rest of the panel. Empty when the place has no
 * reading in any loaded view and nothing is loading.
 */
export function contextSection(docs, at, {view: id = '', chip = '', t = '', nameOf = a => a, lang = 'th', pending = new Set(), failed = new Set(), extraViews = [],
  heading = (title, hint) => `<div class="section-heading"><h3>${esc(title)}</h3><span class="hint">${esc(hint)}</span></div>`} = {}) {
  const e = lang === 'en';
  const place = at || 'TH';
  const view = viewFor(place, id, extraViews);
  const file = contextFile(view.id, place);
  const where = readAt(view.id, place);
  const doc = docs.get(file);
  const usable = validContext(view.id, doc) && has(doc, where);
  const latest = healthLatestReading(docs, view.id, place, lang, nameOf);
  if (!usable && view.id === 'population' && !pending.has(file) && !doc) return '';
  const switches = `<div class="trend-chips ctx-views" role="group" aria-label="${e ? 'Show' : 'แสดง'}">${viewsAt(place, extraViews).map(v => `<button type="button" class="trend-chip" data-context-view="${esc(v.id)}" aria-pressed="${v.id === view.id}">${esc(e ? v.label[1] : v.label[0])}</button>`).join('')}</div>`;
  const head = heading(e ? 'How the area has changed' : 'พื้นที่นี้เปลี่ยนไปอย่างไร',
    e ? 'one chart at a time, each in its own unit' : 'ทีละกราฟ แต่ละกราฟใช้หน่วยของตัวเอง');
  const open = `<section class="panel-section trend-section ctx-section" id="ctx-trend" data-ctx-view="${esc(view.id)}">${head}${switches}`;
  const level = () => `<p class="hint ctx-level">${esc(levelLine(view.id, place, nameOf, e))}</p>`;
  const sourceLine = value => `<p class="hint panel-foot ctx-source">${esc(value)}</p>`;
  if (!usable) {
    const line = pending.has(file) ? (e ? 'Loading…' : 'กำลังโหลด…')
      : failed.has(file) ? (e ? 'This view could not be loaded' : 'โหลดมุมมองนี้ไม่สำเร็จ')
        : (e ? 'No figure for this place in this view' : 'มุมมองนี้ไม่มีตัวเลขของพื้นที่นี้');
    const supplemental = latest ? (place.includes('/D/') ? '' : level()) + latest.html + sourceLine(latest.source) : '';
    return `${open}<p class="hint trend-wait" role="status">${line}</p>${supplemental}</section>`;
  }
  const c = chipFor(doc, where, chip);
  const question = e ? doc.display?.questionEn : doc.display?.question;
  const define = DEFINE[view.id] ? `<p class="hint trend-define">${esc(e ? DEFINE[view.id].en : DEFINE[view.id].th)}</p>` : '';
  const caveat = view.caveat ? `<p class="hint trend-define">${esc(view.caveat[e ? 1 : 0])}</p>` : '';
  const read = readings(doc, where, {chip: c, lang, nameOf});
  const unit = e ? view.unit[1] : view.unit[0];
  const [src, srcEn] = SOURCE[view.id];
  const source = e
    ? `Source: ${srcEn}, read ${dateLabel(doc.source.retrievedAt, lang)}, via CityMETER Administrative Area · ${unit} · ${doc.boundary?.level === 'province' ? 'province outlines' : 'district and province outlines'} of the CityMETER base`
    : `ที่มา: ${src} อ่าน ${dateLabel(doc.source.retrievedAt, lang)} ผ่าน CityMETER Administrative Area · หน่วย ${unit} · ขอบเขต${doc.boundary?.level === 'province' ? 'จังหวัด' : 'อำเภอและจังหวัด'}ตามฐาน CityMETER`;
  return open
    + level()
    + `<div class="trend" data-schema="${TREND_SCHEMA}" data-measure="${esc(doc.measure.id)}" data-scale="${esc(doc.display?.scale || 'landometer-series-10-v8')}">`
    + (question ? `<p class="trend-question">${esc(question)}</p>` : '')
    + read.summary
    + chartHtml(doc, where, {chip: c, lang, nameOf, t})
    + define
    + caveat
    + (latest?.html || '')
    + read.badge
    + `<details class="trend-table-fold"><summary>${e ? 'Show as a table' : 'ดูเป็นตาราง'}</summary>${define}${tableHtml(doc, where, {chip: c, lang, nameOf})}</details>`
    + chipsHtml(doc, where, {chip: c, lang})
    + '</div>'
    + sourceLine(latest ? `${source} · ${latest.source}` : source)
    + '</section>';
}
