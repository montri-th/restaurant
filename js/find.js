/**
 * What the search box of CityMETER · Restaurants knows by name: the entries js/shell/fuzzy.js matches and
 * js/shell/search.js lists (js/shell/finder.js lists them).
 *
 * The product statement reads where restaurants and chain outlets are, by area, by chain and by the place that hosts
 * them. So a name typed here opens the level that answers it: a province, a เขต/อำเภอ or a แขวง/ตำบล (its
 * restaurants), a chain (its page), a company (its chains), a restaurant type (its filter), a place (the restaurants
 * in it), or one restaurant or outlet (its page). The order below is the order among equal matches: places first.
 *
 * Pure: entries from the decoded datasets; no DOM, no numbers shown (a row names what it is and where).
 */
import {buildChainIndex} from './chains.js';
import {decodeRegister} from './register.js';
import {decodeDataset} from './model.js';
import {areaWord, districtWord, buildAreaIndex} from './areas.js';
import {decodeLand} from './land.js';

export const SEARCH_KINDS = Object.freeze([
  {id: 'chain', auto: true}, {id: 'company', auto: true}, {id: 'group', auto: true}, {id: 'centre', auto: true}, {id: 'venue'}, {id: 'store'},
]);
/** Words a name may begin with, or carry, that people add or leave out; an array is one word said two ways. */
export const SEARCH_HEADS = Object.freeze([['ร้านอาหาร', 'ร้าน'], 'restaurant', 'the']);
/** What to try when nothing is found: the kinds of name this demo knows. */
export const SEARCH_HINT = 'ลองชื่อร้าน เครือ สถานที่ แขวง/ตำบล เขต/อำเภอ หรือจังหวัด';

/**
 * Every entry, the places and filters first, then the places that host restaurants, then the restaurants and the
 * chain outlets. `chains` is js/chains.js#buildChainIndex, `register` the chain register (both may be missing).
 */
export function* searchEntries({data, index, chains = null, register = null, land = null}) {
  const P = index.provinceById;
  const ofDistrict = new Map(), ofArea = new Map(), ofProvince = new Map();
  for (const d of index.districtById.values()) {
    const p = P.get(d.province);
    ofDistrict.set(d.id, [d.name, d.nameEn, p?.name, p?.nameEn]);
  }
  for (const a of index.byId.values()) {
    const p = P.get(a.province), d = index.districtById.get(a.district);
    ofArea.set(a.id, [a.name, a.nameEn, d?.name, d?.nameEn, p?.name, p?.nameEn]);
  }
  // A chain as the page names it, also by the name its register or its candidates carry.
  for (const c of chains?.list || []) yield {id: c.key, kind: 'chain', name: c.name, aka: [c.register?.name, ...c.candidates.map(x => x.name)], weight: c.count};
  for (const c of register?.companies || []) if (register.byCompany.has(c.id)) yield {id: c.id, kind: 'company', name: c.name, aka: [c.legal], weight: c.outlets || 0};
  for (const g of data.groups) yield {id: g.id, kind: 'group', name: g.th, nameEn: g.en, aka: [g.short]};
  // A shopping centre, hotel or office of the Land set opens every restaurant in its building; a place of the restaurant
  // sheet that is the same centre is not listed twice, and one whose rows this page does not keep is not listed at all.
  const held = new Map(), centred = new Set();
  for (const r of data.rows) if (r.venue) held.set(r.venue.id, (held.get(r.venue.id) || 0) + 1);
  for (const h of land?.hosts || []) {
    const n = h.fp >= 0 ? (land.rowsByBuilding.get(h.fp)?.length || 0) + (land.outletsByBuilding.get(h.fp)?.length || 0) : 0;
    if (!n) continue;
    for (const id of h.venues || []) centred.add(id);
    yield {id: h.id, kind: 'centre', name: h.name, nameEn: h.nameEn || undefined, within: ofArea.get(h.area), area: h.area, weight: n, host: h, at: [h.lon, h.lat]};
  }
  for (const v of data.venues) if (held.has(v.id) && !centred.has(v.id)) yield {id: v.id, kind: 'venue', name: v.name, weight: held.get(v.id), venue: v};
  for (const r of data.rows) {
    let within = r.area ? ofArea.get(r.area) : r.district ? ofDistrict.get(r.district) : ofProvince.get(r.province);
    if (!within) { const p = P.get(r.province); within = [p?.name, p?.nameEn]; ofProvince.set(r.province, within); }
    // Among equal names the one more people have rated comes first; the count is never shown here.
    yield {id: r.id, kind: 'store', name: r.name, within, province: r.province, area: r.area, weight: r.reviews || 0, row: r};
  }
}

/** The line under a name in the list: what it is and where. Thai; an English page translates it part by part. */
export function searchNote(entry, {index, data}) {
  const province = code => index.provinceById.get(code)?.name || '';
  if (entry.kind === 'chain') return 'เครือร้าน';
  if (entry.kind === 'company') return 'บริษัทเจ้าของเครือ';
  if (entry.kind === 'group') return 'ประเภทร้าน';
  if (entry.kind === 'venue') return ['สถานที่', entry.venue.typeTh].filter(Boolean).join(' · ');
  if (entry.kind === 'centre') { const a = index.byId.get(entry.host.area), d = a && index.districtById.get(a.district); return [entry.host.typeTh || 'สถานที่', d?.name, a ? province(a.province) : ''].filter(Boolean).join(' · '); }
  const r = entry.row, d = r.district ? index.districtById.get(r.district) : null;
  return [data.groups[r.group]?.short, d?.name, province(r.province)].filter(Boolean).join(' · ');
}

/** The address a name opens, in the shared grammar (js/shell/url.js). */
export function searchAddress(entry) {
  const id = encodeURIComponent(entry.id);
  if (entry.kind === 'chain') return `f.brand=${id}`;
  if (entry.kind === 'company') return `n=company:${id}`;
  if (entry.kind === 'group') return `f.group=${id}`;
  if (entry.kind === 'venue') return `e=venue:${id}`;
  if (entry.kind === 'centre') return `e=land:${id}`;
  if (entry.kind === 'store') return `e=store:${id}`;
  return '';
}

/** The files the names come from, and how they are read, for the pictures and titles of shared links. */
export const SEARCH_FILES = Object.freeze({rows: 'data/restaurants.json', areas: 'data/areas.geojson', districts: 'data/districts.geojson', provinces: 'data/provinces.geojson', chains: 'data/chains.json', land: 'data/land.json'});
export function searchContext(f) {
  const index = buildAreaIndex(f.areas, f.districts, f.provinces), data = decodeDataset(f.rows, f.areas), register = decodeRegister(f.chains, index);
  return {data, index, register, chains: buildChainIndex({rows: data.rows, brands: data.brands, register}), land: decodeLand(f.land, null)};
}
