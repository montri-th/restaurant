/**
 * CityMETER · Restaurants — application orchestration.
 *
 * One committed selection drives everything. Three row scopes, named the same
 * way everywhere:
 *   scopeRows — rows after the search/type/price/province/chain filters, BEFORE any
 *               area selection or area focus: the comparison base for the Aha, the
 *               choropleth, the charts and every rank.
 *   baseRows  — scopeRows narrowed by the selected เขต/อำเภอ or แขวง/ตำบล (if any).
 *   rows      — baseRows narrowed by the area focus (if any): pins with detail,
 *               counters, the table.
 *
 * Area focus has three modes (state.focusAreaIds / state.autoFocus):
 *   auto     — default: the three densest subdistricts of the current scope (≥ 30
 *              rows) are the focus, so the first screen already shows detail there.
 *   explicit — ?areas=a,b,c chosen by the user.
 *   none     — ?areas=all: every area filled, nothing quiet.
 *
 * Focus + quiet on the map: data fills, coloured pins, logos, rounded focus
 * massing only for the focused part; everything else stays visible but quiet
 * (outline-only areas, grey dots, pale city massing). Venue level (a venue with a
 * host building, or a store naming one) is its own focus: only its rows carry
 * detail, its host building is the only blue one and the venue x-ray keeps it
 * visible and clickable at any pan/tilt/zoom.
 *
 * Buildings (owner decision 2026-10-23): the display points of the scope are joined
 * to the buildings the map draws (focus-tier OSM footprints + official host
 * buildings, js/building-join.js). In the focus, the buildings of the venues named
 * by the focused rows are drawn in the data colour (official host geometry, or the
 * OSM buildings holding their points) and every building is a click target: a
 * venue's building opens the venue, one point opens the store, several open the
 * building panel ("ร้านที่จุดตกในอาคารนี้"). No point → the click falls through.
 *
 * Map clicks, in order: venue solid (x-ray) → host building → focus pin → focus
 * building → province (country zoom) → แขวง/ตำบล (`area-hit`, every zoom): a click
 * on another frame moves there; quiet context dots are never targets. Labels of the
 * frames in view are kept (recomputed on moveend), so the next area is one click away.
 *
 * Camera: 3D by default (camera.js presets city/model/eye) with a 2D plan
 * toggle; the basemap is generated (map-style.js) on OpenFreeMap tiles.
 * Panel modes: overview | district | area | venue | building | store (with a back stack).
 * URL state (own names, inside): filters, district, area, areas, view, store, place, land, outlet, company,
 * chains, rdots, lens, view3d, cam — written in the shared grammar d · at · e · n · m · f.* · focus · view · v3d ·
 * cam by citymeter-shell (js/shell/url.js), with a browser history entry per level (the back button goes up a level).
 *
 * Two more data sets (release 0.3, owner request 2026-10-28), loaded after the first paint:
 *   chain register (data/chains.json, js/register.js) — the national register of chain outlets. Its unit
 *     (one outlet_id per listed branch) differs from the snapshot's (one overlay observation), so its numbers
 *     are never added to the snapshot's. Both are drawn on one map (at the owner's request of 2026-10-28): every
 *     outlet as a dot from city zoom, the snapshot's frames, labels, dots, massing and buildings in every view;
 *     panel modes chains | chain | company | outlet highlight the register selection on top of that.
 *   Land join (data/land.json + land-buildings.geojson, js/land.js) — registry Land hosts (shopping centres,
 *     hotels, offices) and the restaurant points / register outlets that fall in or touch their building.
 *     Panel mode land opens one host at venue level (its building in the data colour, x-ray, eye camera).
 * URL: chains=1 (+ rq=query), chain, company, outlet, land.
 */
import {registerDataNames, registerExtraNames} from './lang.js';
import {PROVINCES, ALL_PROVINCES, registerProvinces, isCoveredProvince, PRICE_BUCKETS, PRICE_LABELS, LEGACY_PRICE, LEGACY_PRICE_LABELS, SIZE_BANDS, SIZE_LABELS, SIZE_SHORT, attachSegments, provinceByCode, provinceCodeFrom, decodeDataset, outletRows, deriveChainGroups, entryParts, filterRows, summarize, hasPoint, productionLink, FOOD, foodLabel, foodMix, floorLabel} from './model.js';
import {buildAreaIndex, areaWord, districtWord, areaLocator} from './areas.js';
import {summarizeAreaInsight, filterAreaRows, MIN_AREA_ROWS} from './area-insight.js';
import {LENSES, DEFAULT_LENS, LENS_TEST, lensOf, lensFilters, lensesOffered, lensShare} from './lenses.js';
import {renderInsightChart} from './charts.js';
import {loadMapLibrary} from './vendors.js';
import {installRestaurantPins, PIN_LAYERS} from './pins.js';
import {installVenueBuildings, hostedVenueIds, HOST_LAYERS, LAND_LAYERS} from './buildings.js';
import {decodeRegister, byHostPoint, hostKey} from './register.js';
import {installRegisterLayer, REGISTER_MIN_ZOOM} from './register-layer.js';
import {decodeLand, applyOutletDisplay, applyRowDisplay, landOfRow, landOfOutlet, landProfile, hostsOf, aroundGeometry, geometryBounds} from './land.js';
import {renderLandHostsIn, renderStoreLand, renderStoreRegister, renderChains, renderCompany, renderOutlet, renderLand, setSourceDates, registerChecked} from './register-panel.js';
import {rampMarkup} from './legend.js';
import {buildChainIndex, chainsOf, chainLabel} from './chains.js';
import {installVenueXray} from './venue-xray.js';
import {configureBrandLogos, brandLogoMarkup} from './brand-logos.js';
import {configureVenueLogos} from './venue-logos.js';
import {installAreaLayers, installAreaLabels, buildAreaModel, featureBounds, FILL_MAX_ZOOM, AREA_MIN_ZOOM} from './map-layers.js';
import {installProvinceLayers, buildProvinceModel, provinceBounds, PROVINCE_FILL_MAX_ZOOM, PROVINCE_LABEL_MAX_ZOOM} from './provinces.js';
import {buildOverview, buildAreaProfile, buildDistrictProfile, buildStoreDetail, buildVenueProfile, buildBuildingProfile, areaCharacter} from './profile-model.js';
import {renderOverview, renderBrandHead, overviewList, renderArea, renderDistrict, renderVenue, renderBuilding, renderStore, renderFilterChips, link, esc, num, dec, dens, thaiDate, heading} from './panel.js';
import {joinRows, venueBuildings, buildingVenues, resolveBuilding, venueNeighbours, venueRegion, containsPoint, wholeBuilding} from './building-join.js';
import {createLoneBuilding} from './lone-building.js';
import {installSiteCampus, CAMPUS_LAYER} from './shell/venue-campus.js';
import {buildMapStyle, basemapPalette, TILEJSON_URL, MASSING_BEFORE, SOURCE_ID} from './map-style.js';
import {streetView, streetLines, namedStreetLines, aimCamera} from './outbound.js';
import {installMassing, outerRings} from './massing.js';
import {presetFor, applyPreset, fitPitched, framePoint} from './camera.js';
import {buildBreadcrumb, renderBreadcrumb, breadcrumbText} from './breadcrumb.js';
import {createCodec, createNavigator} from './shell/url.js';
import {guardRetainedTiles, mapBudget, budgetPixelRatio, reloadOnContextLoss, mapTrouble} from './shell/maplibre-guard.js';
import {pageTitle} from './shell/title.js';
import {installFinder} from './shell/finder.js';
import {zoneOpen, watchZone} from './shell/zones.js';
import {openParts, allParts, refill} from './shell/parts.js';
import {installLitPlaces} from './shell/lit-places.js';
import * as FIND from './find.js';
import {classify} from './scales.js';
import {cueMarkup} from './cues.js';
import {contextSection, contextFile, contextDoc, validContext, viewFor} from './context-trends.js';
import {LANG} from './shell/i18n.js';
import {createMarket} from './shell/market.js';
import {pageFreshness} from './shell/fresh-line.js';
import {LOOK} from './look.js';

const freshness = pageFreshness();        // which source waits for its next round (data/freshness.json)

const $ = id => document.getElementById(id);
const FIELDS = ['search', 'group', 'food', 'price', 'size', 'province', 'brand'];
const BANGKOK = {center: [100.535, 13.745], zoom: 12.2};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobilePortrait = () => matchMedia('(max-width: 760px) and (orientation: portrait)').matches;

const state = {
  // Area trends are loaded once per relative file, as each view is shown.
  context: {docs: new Map(), loading: new Set(), failed: new Set(), view: 'births-deaths', chip: ''},
  data: null, index: null, areasGeo: null, districtsGeo: null, provincesGeo: null, buildingGeo: null, hosted: new Set(),
  coverage: null, coveredIds: new Set(),
  scopeRows: [], baseRows: [], rows: [], insight: null,
  view: 'density', page: 0,
  focusAreaIds: [], autoFocus: true, focusIds: [], selectedArea: '', selectedDistrict: '', selectedId: '',
  panel: {mode: 'overview', id: ''}, history: [],
  map: null, loaded: false, mapTheme: '', popup: null, initialCameraDone: false, tileTemplate: '',
  view3d: true, twoPoint: true, framed: null, shaper: null, shapedAt: null, showAreas: true,
  pins: null, buildings: null, massing: null, xray: null, areaLayers: null, labels: null, areaModel: null,
  provinceLayers: null, provinceLabels: null, provinceModel: null, rowById: new Map(), venueById: new Map(), brandById: new Map(),
  scopeKey: '', join: null, buildingSel: null, labelView: new Map(), renderedSig: '', locateArea: null,
  // Chain register (data/chains.json — loaded with the snapshot since 0.6.0: one population) and the Land join
  // (data/land.json + land-buildings.geojson, after the first paint or before it when the URL opens a Land view).
  register: null, land: null, landGeo: null, extras: null, extrasState: 'idle', registerLayer: null, landBuildings: null,
  venueLand: new Map(), landVenue: new Map(), nationalOf: new Map(), snapshotOf: new Map(), registerShown: 0,
  chains: null, chainGroups: new Map(), // one chain index across both sheets (js/chains.js); register brand id → derived food type
  showRegister: true, // every chain outlet as a pin from city zoom (map chip “หมุดสาขา”; ?rdots=0 hides them)
};
/** Panel modes that come from the chain register (the directory, a company, an outlet); a chain itself is the brand filter. */
const REGISTER_MODES = new Set(['chains', 'company', 'outlet']);
const registerMode = () => REGISTER_MODES.has(state.panel.mode);
/** Area frames, labels and context dots of the snapshot are shown in every view (the register shares the map). */
const areasShown = () => state.showAreas;

/* ---------- address (citymeter-shell, js/shell/url.js) ---------- */
// The page keeps its own parameter names inside (saveURL / restoreFromURL); the shell writes them in the shared
// grammar d · at · e · n · m · f.* · focus · view · v3d · cam, and opening an area, a store, a place, an outlet or a
// company adds one browser history entry, so the back button goes up a level. `at` reaches the subdistrict
// (BKK/S/102601). Old links (?district=, ?area=, ?store=, ?place=, ?land=, ?outlet=, ?company=, ?lens= …) still open
// and are rewritten. The `e` kinds are provisional until the dataset registry declares them: `store`, `outlet`,
// `venue` (this dataset's own place ids, RV-/RX-) and `land` (the Land host ids, SC-/VN-; `site` once the registry
// confirms them as accepted venue ids); a company is the network `n=company:`. `chains`, `rdots` and `rq` stay as they are.
const nav = createNavigator(createCodec({
  dataset: 'restaurant', levels: ['P', 'D', 'S'], place: {province: 'province', D: 'district', S: 'area'},
  items: {store: 'store', outlet: 'outlet', place: 'venue', land: 'land'}, networks: {company: 'company'}, filters: FIELDS,
  rename: {lens: 'm', areas: 'focus', view: 'view', view3d: 'v3d', cam: 'cam'},
  provinceOf: (code, kind) => (kind === 'S' ? state.index?.byId.get(code) : state.index?.districtById.get(code))?.province || '',
}), {onPop: restoreFromHistory});
/* ---------- helpers ---------- */
const values = () => Object.fromEntries(FIELDS.map(k => [k, $(k).value]));
const rowById = id => state.rowById.get(id) || null;
const areaById = id => state.index.byId.get(id) || null;
const districtById = id => state.index.districtById.get(id) || null;
// Null-safe: an embedding page or extension may detach the tray while map callbacks are still queued.
const bottomSpace = () => ($('insights')?.getBoundingClientRect().height ?? 0) + 12;
/** Area/province labels also keep clear of the map attribution (its live height is --attrib-height on .map-panel). */
const labelBottomSpace = () => { const panel = document.querySelector('.map-panel'); return bottomSpace() + (panel ? parseFloat(getComputedStyle(panel).getPropertyValue('--attrib-height')) || 0 : 0); };
const activeFilterCount = f => FIELDS.filter(k => f[k]).length;
const overviewPanel = () => ({mode: 'overview', id: ''});
/** Half-height sheet on a phone: frame a point above it (a quarter of the viewport up). */
const sheetOffset = () => (mobilePortrait() ? [0, -Math.round(window.innerHeight * ($('panel').classList.contains('is-expanded') ? 0.34 : 0.22))] : [0, 0]);
const announce = text => { $('announcement').textContent = text; };
const theme = () => document.documentElement.dataset.theme;
const focusMode = () => (state.focusAreaIds.length ? 'explicit' : state.focusIds.length ? 'auto' : 'none');
const sheetOpen = () => mobilePortrait() && $('panel').classList.contains('is-open');
const animate = () => !reduced();

/** The venue being looked at: venue mode, or a store whose name links it to a venue. */
function currentVenue() {
  if (state.panel.mode === 'venue') return state.venueById.get(state.panel.id) || null;
  if (state.panel.mode === 'store') return rowById(state.panel.id)?.venue || null;
  return null;
}
/** The building being looked at (building mode): {key, kind, footprint, rows, height}. */
const currentBuilding = () => (state.panel.mode === 'building' ? state.buildingSel : null);
/** The Land host being looked at (land mode), or null. */
const currentLand = () => (state.panel.mode === 'land' ? state.land?.hostById.get(state.panel.id) || null : null);
/** The Land host whose building an open store's point falls in (drawn in the data colour, like an outlet's), or null. */
function storeLand() {
  if (state.panel.mode !== 'store' || !state.land) return null;
  const rel = landOfRow(state.land, state.panel.id);
  return rel && rel.rel === 'in' ? rel.hosts[0] || null : null;
}
/**
 * Building focus (owner 2026-10-28 22:03): the building being looked at always gets the two-point camera, the x-ray
 * and the see-through treatment of whatever stands in front of it — a Land host's building (Land view), a hosted
 * venue's (venue view, or a store of that venue), the Land building an open outlet's or store's point falls in, a
 * clicked building (building view: official host or OpenStreetMap block), or the OpenStreetMap blocks a name-only
 * venue's points fall in once the join has found them.
 */
const buildingFocus = () => {
  const h = currentLand();
  if (state.campus?.features().length) return true;
  if (h) return h.fp >= 0 && state.land.buildings.has(h.fp);
  if (outletLand() || storeLand() || currentBuilding()) return true;
  const v = currentVenue();
  if (v && state.hosted.has(v.id)) return true;
  if (v && state.panel.mode === 'venue') return highlightIds().length > 0;
  return pointBuildingIds().length > 0;
};
/** Where the open store or outlet stands: [lon, lat], or null. */
const openPoint = () => { const {mode, id} = state.panel, r = mode === 'store' ? rowById(id) : mode === 'outlet' ? state.register?.byId.get(id) : null; return hasPoint(r) ? [r.longitude, r.latitude] : null; };
/** What the eye-angle camera looks at: the building being looked at, or an open store or outlet whose building is not known (yet). */
const eyeOpen = () => buildingFocus() || Boolean(openPoint());
const cameraPreset = () => presetFor({view3d: state.view3d, mode: ['overview', 'district'].includes(state.panel.mode) ? 'overview' : 'detail', twoPoint: state.twoPoint && eyeOpen()});

function saveURL() {
  const f = values(), p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v) p.set(k, v);
  if (state.selectedDistrict) p.set('district', state.selectedDistrict);
  if (state.selectedArea) p.set('area', state.selectedArea);
  if (state.focusAreaIds.length) p.set('areas', state.focusAreaIds.join(','));
  else if (!state.autoFocus) p.set('areas', 'all');
  if (state.view !== 'density') p.set('view', state.view);
  if (!state.showRegister) p.set('rdots', '0');
  if (state.panel.mode === 'store' && state.panel.id) p.set('store', state.panel.id);
  if (state.panel.mode === 'venue' && state.panel.id) p.set('place', state.panel.id);
  if (state.panel.mode === 'chains') p.set('chains', '1');
  if (state.panel.mode === 'company' && state.panel.id) p.set('company', state.panel.id);
  if (state.panel.mode === 'outlet' && state.panel.id) p.set('outlet', state.panel.id);
  if (state.panel.mode === 'land' && state.panel.id) p.set('land', state.panel.id);
  if (!state.view3d) p.set('view3d', '0');
  if (!state.twoPoint) p.set('cam', 'model');
  // A bare URL opens the default lens, so the unfiltered overview names its own lens to survive a reload or a share.
  if (!p.size && DEFAULT_LENS !== 'density') p.set('lens', 'density');
  // A building view has no address of its own: the address stays on what it was opened from.
  if (state.panel.mode !== 'building') nav.commit(p);
}

/* ---------- theme ---------- */
function applyTheme() {
  const value = $('theme').value;
  const next = value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : value;
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('citymeter-restaurants-theme', value); } catch {}
  if (state.map && next !== state.mapTheme) {
    state.loaded = false;
    disposeSpatial();
    state.mapTheme = next;
    state.map.setStyle(buildMapStyle(next), {diff: false});
  }
  if (state.data) drawChart();
}

function disposeSpatial() {
  for (const k of ['campus', 'xray', 'registerLayer', 'landBuildings', 'buildings', 'massing', 'pins']) { try { state[k]?.dispose(); } catch (e) { console.warn('dispose', k, e); } state[k] = null; }
  state.areaLayers = null; state.provinceLayers = null;
}

/* ---------- selection ---------- */
// ---- the registers arrive in parts (js/shell/parts.js): the exact points of a province, and the addresses and sources of its chain outlets, come when it is looked into ----
/** What a row says only once its part is here: a row of the snapshot, and an outlet of the chain register. */
const LATE = Object.freeze({row: ['gx', 'gy', 'longitude', 'latitude'], outlet: ['longitude', 'latitude', 'address', 'source', 'sourceSite', 'checked', 'floor', 'zone', 'unit', 'haystack']});
/** The provinces of some rows, and of what stands round them. */
const partsOf = rows => [...rows.map(r => r?.province), ...state.parts.near(rows.map(r => [r?.longitude, r?.latitude]))];
/** A place opens with its exact point and its sources, and those round it: their parts are read first. True while they are on their way. */
function waitFor(rows, again) {
  if (!state.parts || state.parts.whole || state.parts.has(partsOf(rows))) return false;
  $('panel').setAttribute('aria-busy', 'true');
  state.parts.need(partsOf(rows)).then(() => { $('panel').removeAttribute('aria-busy'); again(); });
  return true;
}
/** What the view looks into: the chosen province, the open area, and the areas in focus; every outlet's address while something is searched for. */
function lookInto() {
  if (!state.parts || state.parts.whole) return null;
  const f = values();
  if (f.search) state.outletParts?.needAll();
  return state.parts.need([f.province, ...[state.selectedArea, ...(state.focusIds || [])].map(id => id && areaById(id)?.province), state.selectedDistrict && districtById(state.selectedDistrict)?.province]);
}
/** The rows of the open place of an address. */
function openRows() {
  const {mode, id} = state.panel, venue = mode === 'venue' && state.venueById.get(id), host = mode === 'land' && state.land?.hostById.get(id);
  if (venue) return state.data.rows.filter(r => r.venue === venue);
  if (host) return [{province: '', longitude: host.lon, latitude: host.lat}];
  return mode === 'store' ? [rowById(id)] : mode === 'outlet' ? [state.register?.byId.get(id)] : [];
}
/** Parts have come: the same rows say it exactly now. The view, the panel and the camera stay as they are. */
function onParts(kind, [rows]) {
  const list = kind === 'row' ? [...state.data.rows.filter(r => r.kind !== 'outlet'), ...state.data.moved] : state.register.outlets;
  const now = kind === 'row' ? decodeDataset(state.raw.row, state.areasGeo, rows) : decodeRegister(state.raw.outlet, state.index, rows);
  refill(list, kind === 'row' ? [...now.rows, ...now.moved] : now.outlets, LATE[kind]);
  // A point inside its Land building is drawn there again, from the exact point it came from.
  for (const r of list) if (r.snapped) { r.sourceLongitude = null; r.sourceLatitude = null; }
  if (state.land) { if (kind === 'row') applyRowDisplay(state.land, state.rowById); else applyOutletDisplay(state.land, state.register.byId); }
  if (kind === 'outlet') { state.register.byHostPoint = byHostPoint(state.register.outlets); state.registerLayer?.moved(); }
  state.arrived = (state.arrived || 0) + 1;
  refreshJoin.key = '';
  if (!state.started) return;
  if (kind === 'outlet' && values().search) { state.scopeKey = ''; update(); return; }
  updatePins();
  if (state.loaded) updateSpatialLayers();
}
/** The rows of the quiet dots: the same list until the view changes, or a part has moved some of them. */
function pinContext(rows) {
  if (pinContext.of !== rows || pinContext.at !== state.arrived) Object.assign(pinContext, {of: rows, at: state.arrived, rows: state.arrived ? rows.slice() : rows});
  return pinContext.rows;
}
/** One of the two registers, with its parts. */
const partsOfFile = (kind, json) => { state.raw = {...state.raw, [kind]: json}; return state.parts.add(openParts(json, {fetchJSON, onChange: rows => onParts(kind, rows), onError: e => { partial('parts'); console.warn('Part of the register unavailable', e?.message || e); }})); };
/** The longest the page waits, at its start, for the exact points of what it opens on. */
const PART_WAIT_MS = 2500;
const forParts = asked => Promise.race([asked, new Promise(resolve => setTimeout(resolve, PART_WAIT_MS))]);

function update({fit = false} = {}) {
  const f = values();
  // The scope only changes with the filters: a selection reuses it (and the pins keep their context).
  const scopeKey = JSON.stringify(f);
  if (scopeKey !== state.scopeKey) {
    state.scopeRows = filterRows(state.data.rows, f); state.scopeKey = scopeKey;
    // One population, two kinds of mark: restaurant symbols (js/pins.js) and outlet pins (js/register-layer.js).
    state.scopeRestaurants = state.scopeRows.filter(r => r.kind !== 'outlet');
    state.scopeOutlets = state.scopeRows.filter(r => r.kind === 'outlet');
    state.scopeAllOutlets = state.scopeOutlets.length === (state.data.outlets || []).length;
    state.scopeFood = null;
  }
  const area = state.selectedArea ? areaById(state.selectedArea) : null;
  const district = !area && state.selectedDistrict ? districtById(state.selectedDistrict) : null;
  state.baseRows = area ? state.scopeRows.filter(r => r.area === area.id) : district ? state.scopeRows.filter(r => r.district === district.id) : state.scopeRows;
  state.coverage = scopedCoverage({province: f.province, district: district?.id || ''});
  state.insight = summarizeAreaInsight(district ? state.baseRows : state.scopeRows, state.index, {coverage: state.coverage});
  // A chain's page (brand filter) shows every row of the chain with detail: no automatic three-area focus there.
  state.focusIds = state.focusAreaIds.length ? state.focusAreaIds : (state.autoFocus && !zoneOpen() && !area && !district && !f.brand ? state.insight.areaIds : []);
  state.rows = state.focusIds.length ? filterAreaRows(state.baseRows, new Set(state.focusIds)) : state.baseRows;
  state.page = 0;
  if (update.modelScope !== state.scopeRows || update.modelProvince !== f.province) {
    state.areaModel = buildAreaModel(state.scopeRows, state.index, {allAreaIds: state.coveredIds, province: f.province});
    update.modelScope = state.scopeRows; update.modelProvince = f.province;
  }

  // Keep the panel honest: drop a store/venue that left the filtered scope.
  const fallback = () => (area ? {mode: 'area', id: area.id} : district ? {mode: 'district', id: district.id} : overviewPanel());
  if (state.panel.mode === 'store' && !state.scopeRows.some(r => r.id === state.panel.id)) { state.panel = fallback(); state.history = []; }
  if (state.panel.mode === 'venue' && !state.scopeRows.some(r => r.venue?.id === state.panel.id)) { state.panel = fallback(); state.history = []; }
  if (state.panel.mode === 'building') {
    // The building keeps its own footprint: its rows follow the filters; none left → back to the area.
    const b = state.buildingSel;
    const rows = b ? state.scopeRows.filter(r => containsPoint(b.footprint, [r.longitude, r.latitude])) : [];
    if (rows.length) state.buildingSel = {...b, rows};
    else { state.panel = fallback(); state.history = []; state.buildingSel = null; }
  }
  if (state.panel.mode === 'area' && !area) state.panel = overviewPanel();
  if (state.panel.mode === 'district' && !district) state.panel = area ? {mode: 'area', id: area.id} : overviewPanel();
  if (state.panel.mode === 'overview' && (area || district)) state.panel = fallback();
  if (state.panel.mode !== 'store') { state.selectedId = ''; state.pins?.select(''); state.popup?.remove(); state.popup = null; }
  else state.selectedId = state.panel.id;

  const s = summarize(state.rows);
  $('filter-count').textContent = activeFilterCount(f) ? String(activeFilterCount(f)) : '';
  $('filter-chips').innerHTML = renderFilterChips(f, {
    group: Object.fromEntries(state.data.groups.map(g => [g.id, g.th])), food: f.food ? {[f.food]: foodLabel(f.food)} : {}, price: {...PRICE_LABELS, ...LEGACY_PRICE_LABELS}, size: SIZE_LABELS,
    province: Object.fromEntries(ALL_PROVINCES.map(p => [p.code, p.th])), brand: Object.fromEntries((state.chains?.list || []).map(c => [c.key, c.name])), venue: {}});
  renderPanel(s);
  renderLegend();
  if (state.loaded) {
    updatePins();
    updateSpatialLayers();
    if (fit) fitMap();
    else if (state.lastPreset && cameraPreset() !== state.lastPreset) applyPreset(state.map, cameraPreset(), {animate: animate()});
    state.lastPreset = cameraPreset();
  }
  drawChart();
  syncList();
  lookInto();
  saveURL();
  announce(`พบ ${num(s.count)} ร้าน`);
}

/**
 * Rows with full detail on the map, in the counter and in the table: the venue's own rows
 * (restaurants whose name refers to it) at venue level, else the focused rows.
 */
function detailRows() {
  // Register views: the register selection is the focus; the snapshot stays on the map as quiet context.
  if (registerMode()) return [];
  if (state.panel.mode === 'land') {
    const key = `${state.panel.id}|${state.scopeKey}`;
    if (detailRows.landKey !== key) { detailRows.landKey = key; detailRows.landRows = landRows(state.panel.id); }
    return detailRows.landRows;
  }
  const b = currentBuilding();
  if (b) return b.rows;
  const v = currentVenue();
  if (v && (state.panel.mode === 'venue' || state.hosted.has(v.id))) {
    if (detailRows.key !== v.id || detailRows.scope !== state.scopeRows) {
      detailRows.key = v.id; detailRows.scope = state.scopeRows; detailRows.rows = state.scopeRows.filter(r => r.venue?.id === v.id);
    }
    return detailRows.rows;
  }
  return state.rows;
}

/** Snapshot rows (in the filtered scope) whose display points fall in or touch a Land host's building. */
function landRows(hostId) {
  const h = state.land?.hostById.get(hostId);
  if (!h || h.fp < 0) return [];
  const keys = new Set(state.land.rowsByBuilding.get(h.fp) || []);
  return state.scopeRows.filter(r => keys.has(r.id));
}

/* ---------- chain register + Land join (loaded after the first paint) ---------- */

/** Fetch and decode both extra data sets once; the snapshot never waits for them (unless the URL opens their views). */
function loadExtras() {
  if (state.extras) return state.extras;
  state.extrasState = 'loading';
  const resources = ['data/land.json', 'data/land-buildings.geojson'];
  state.extras = Promise.allSettled(resources.map(r => fetchJSON(r, {timeout: 60000}))).then(([land, landGeo]) => {
    if (land.status === 'fulfilled' && landGeo.status === 'fulfilled' && validFeatureCollection(landGeo.value)) {
      try { state.landGeo = landGeo.value; state.land = decodeLand(land.value, landGeo.value); } catch (e) { state.land = null; console.warn('Land join', e); }
      if (state.land) registerExtraNames({land: state.land});
    } else { partial('land'); console.warn('Land join', land.reason || landGeo.reason || 'invalid building outlines'); }
    // Points that lay within 10 m of their Land building are drawn inside it (at the owner's request of 2026-10-28): outlets before the register layer is built, rows before the map re-sends them (`snapped`).
    if (state.register && state.land) applyOutletDisplay(state.land, state.register.byId);
    state.rowsSnapped = state.land ? applyRowDisplay(state.land, state.rowById) : 0;
    linkExtras();
    state.extrasState = state.register || state.land ? 'ready' : 'failed';
    setSourceDates({snapshot: state.data.meta?.retrievedOn || state.data.meta?.asOf || '', registerFrom: state.register?.meta.checkedFrom || '', registerTo: state.register?.meta.checkedTo || '', registerReadBack: state.register?.meta.readBackOn || '', land: state.land?.meta?.checkedOn || ''});
    return true;
  });
  return state.extras;
}

/**
 * Links between the data sets, by id only: a sheet venue ↔ the Land shopping host that names it (`hosts[].venues`,
 * written by scripts/build-land.py where both record the same CityMETER shopping centre); a snapshot brand candidate → the register brands its sheet row names (01_BRANDS.national_brand_ids).
 */
function linkExtras() {
  const hostOf = new Map((state.land?.hosts || []).flatMap(h => (h.venues || []).map(id => [id, h])));
  state.venueLand = new Map(); state.landVenue = new Map();
  for (const v of state.data.venues) {
    const h = hostOf.get(v.id);
    if (h) { state.venueLand.set(v.id, h); if (!state.landVenue.has(h.id)) state.landVenue.set(h.id, v); }
  }
  state.nationalOf = new Map(); state.snapshotOf = new Map();
  const reg = state.register;
  if (reg) for (const b of state.data.brands) {
    const list = (b.national || []).map(id => reg.brandById.get(id)).filter(Boolean);
    if (!list.length) continue;
    state.nationalOf.set(b.id, list);
    for (const x of list) { if (!state.snapshotOf.has(x.id)) state.snapshotOf.set(x.id, []); state.snapshotOf.get(x.id).push(b); }
  }
}

/** Snapshot rows of the filtered scope per Land building, cached per scope. */
function landScopeCounts() {
  if (!state.land) return new Map();
  if (landScopeCounts.scope === state.scopeRows) return landScopeCounts.value;
  // Every building a point falls in (a point inside nested buildings counts for each of them).
  const scope = scopeKeySet(), m = new Map();
  for (const [b, keys] of state.land.rowsByBuilding) { let n = 0; for (const k of keys) if (scope.has(k)) n++; if (n) m.set(b, n); }
  landScopeCounts.scope = state.scopeRows; landScopeCounts.value = m;
  return m;
}
/** Register outlets per Land building within the filtered scope (one population: outlets follow the filters too). */
function landScopeOutlets() {
  if (!state.land) return new Map();
  if (landScopeOutlets.scope === state.scopeRows) return landScopeOutlets.value;
  const scope = scopeKeySet(), m = new Map();
  for (const [b, keys] of state.land.outletsByBuilding) { let n = 0; for (const k of keys) if (scope.has(k)) n++; if (n) m.set(b, n); }
  landScopeOutlets.scope = state.scopeRows; landScopeOutlets.value = m;
  return m;
}

/** One Land building as a list entry: its main host (or `host`), the other registry names on the same footprint,
 * and the scope rows / register outlets in or at it. Hosts sharing a footprint are one building, never repeated rows. */
function landEntry(building, host = null) {
  const hosts = hostsOf(state.land, building), main = host || hosts[0];
  return {host: main, cohosts: hosts.filter(h => h !== main), building,
    rows: landScopeCounts().get(building) || 0, outlets: landScopeOutlets().get(building) || 0};
}

/** Land buildings with a host whose source point lies in the given subdistricts, one entry per building. Nested or
 * touching outlines (a complex around a mall) can hold the same points: a later entry names the listed building it
 * repeats, so nobody adds the two rows. Ties list the registry's reviewed geometry and shopping hosts first. */
function landHostsIn(areaIds, {limit = 12} = {}) {
  if (!state.land) return [];
  const ids = areaIds instanceof Set ? areaIds : new Set(areaIds);
  const buildings = new Set(state.land.hosts.filter(h => h.fp >= 0 && (!ids.size || ids.has(h.area))).map(h => h.fp));
  const rank = h => (String(h.fpBy || '').startsWith('registry') ? 0 : 10) + ({shopping: 0, office: 1, hotel: 2}[h.ds] ?? 3);
  const all = [...buildings].map(b => landEntry(b))
    .filter(x => x.rows > 0 || x.outlets > 0)
    .sort((a, b) => (b.rows + b.outlets) - (a.rows + a.outlets) || rank(a.host) - rank(b.host) || a.host.name.localeCompare(b.host.name, 'th'));
  // The header counts every building; the list shows the first `limit` (a list length is never shown as a total).
  const list = all.slice(0, limit);
  list.total = all.length;
  const scope = scopeKeySet();
  const keys = list.map(x => new Set([...(state.land.rowsByBuilding.get(x.building) || [])].filter(k => scope.has(k))));
  list.forEach((x, i) => {
    for (let j = 0; j < i && !x.repeats; j++) {
      let n = 0;
      for (const k of keys[i]) if (keys[j].has(k)) n++;
      if (n) x.repeats = {host: list[j].host, rows: n};
    }
  });
  return list;
}

/** The main Land host of a building (shopping, then office, then hotel). */
const mainLandHost = building => hostsOf(state.land, building)[0] || null;

/** The table and its counter: the snapshot rows that carry detail (register views keep the filtered rows). */
const tableRows = () => (registerMode() ? state.rows : detailRows());
function syncList() {
  const rows = tableRows(), b = currentBuilding(), v = rows === state.rows || b ? null : currentVenue();
  $('result-count').textContent = num(rows.length);
  const land = state.panel.mode === 'land' ? state.land?.hostById.get(state.panel.id) : null;
  $('results-title').textContent = land ? `ร้านในอาคารของ ${land.name}` : registerMode() ? 'ร้านตามตัวกรอง' : b ? 'ร้านที่จุดตกในอาคารนี้' : v ? `ร้านที่ชื่ออ้างถึง ${v.name}` : 'ร้านตามตัวกรอง';
  if (syncList.last !== rows) state.page = 0;
  syncList.last = rows;
  renderTable();
}

function updatePins() {
  if (!state.pins) return;
  const focus = detailRows();
  const selected = state.selectedId ? rowById(state.selectedId) : null;
  const focusSet = new Set(focus.map(r => r.id));
  const restaurants = focus.some(r => r.kind === 'outlet') ? focus.filter(r => r.kind !== 'outlet') : focus;
  const list = selected && selected.kind !== 'outlet' && !focusSet.has(selected.id) ? [...restaurants, selected] : restaurants;
  if (selected) focusSet.add(selected.id);
  // Context = the whole scope's restaurants (same array while the filters are unchanged → not re-sent); outlets are the
  // register layer's pins; focus symbols cover their own dot.
  state.pins.update(list, {context: pinContext(state.scopeRestaurants || state.scopeRows)});
  if (state.selectedId) state.pins.select(state.selectedId);
}

/**
 * The area the dataset covers within the current province / district filter: frames
 * that hold at least one row of the FULL dataset (the denominator of every
 * "พื้นที่ที่มีข้อมูล" density). Frames without any row are no_data, not zero.
 */
function scopedCoverage({province = '', district = ''} = {}) {
  let km2 = 0, areas = 0;
  for (const id of state.coveredIds) {
    const a = areaById(id);
    if (!a || (province && a.province !== province) || (district && a.district !== district)) continue;
    km2 += a.km2 || 0; areas++;
  }
  return {km2, areas};
}

/* ---------- breadcrumb ---------- */
function renderCrumbs() {
  const {mode, id} = state.panel;
  let crumbs;
  if (mode === 'venue') {
    const v = currentVenue(), rs = state.scopeRows.filter(r => r.venue?.id === v?.id);
    const provinces = [...new Set(rs.map(r => r.province))];
    crumbs = buildBreadcrumb({venue: v ? {id: v.id, name: v.name, province: provinces.length === 1 ? provinces[0] : ''} : null, province: $('province').value});
  } else if (mode === 'store' || mode === 'building') {
    const r = mode === 'store' ? rowById(id) : currentBuilding()?.rows[0];
    crumbs = buildBreadcrumb({area: r ? areaById(r.area) : null, province: r?.province || ''});
  } else if (mode === 'land') {
    // A Land host is like a store: the panel heading, never a crumb — its crumbs are its source point's แขวง/ตำบล.
    const a = currentLand() ? areaById(currentLand().area) : null;
    crumbs = buildBreadcrumb({area: a, province: a?.province || ''});
  } else if (mode === 'outlet') {
    const o = state.register?.byId.get(id), a = o?.area ? areaById(o.area) : null;
    crumbs = buildBreadcrumb({area: a, province: a?.province || ''});
  } else if (registerMode()) {
    crumbs = buildBreadcrumb({});
  } else {
    crumbs = buildBreadcrumb({province: $('province').value, area: state.selectedArea ? areaById(state.selectedArea) : null, district: state.selectedDistrict ? districtById(state.selectedDistrict) : null});
  }
  $('crumbs').innerHTML = renderBreadcrumb(crumbs);
  const reg = state.register;
  const o = mode === 'outlet' ? reg?.byId.get(id) : null;
  const regTitle = mode === 'company' ? reg?.companyById.get(id)?.name : o ? `${o.brand.name}${o.name && o.name !== o.brand.name ? ` ${o.name}` : ''}` : mode === 'chains' ? 'เครือร้าน' : '';
  const chain = !registerMode() && $('brand').value ? chainLabel(state.chains?.byKey.get($('brand').value)) : '';
  // Tab title: what the view shows, then the product, ≤ 60 characters (LDS FAVICON-01, js/shell/title.js).
  const place = crumbs[crumbs.length - 1].label;
  document.title = pageTitle(registerMode() ? regTitle || 'เครือร้าน'
    : mode === 'store' ? rowById(id)?.name || place : mode === 'land' ? currentLand()?.name || place
    : mode === 'building' ? `อาคาร ${place}` : chain ? `${chain} ${place}` : `ร้านอาหาร ${place}`);
  return crumbs;
}

/* ---------- panel ---------- */
const densityClassOf = a => {
  const m = state.areaModel;
  const x = m?.areas.find(y => y.id === a.id);
  return x?.fill || classify(a.density, m?.classes || {classes: [], zero: {}}).fill || 'var(--scale-count-3)';
};

const extrasPending = () => state.extrasState === 'idle' || state.extrasState === 'loading';

const extrasNote = () => `<section class="panel-section"><p class="hint">${extrasPending() ? 'กำลังโหลดข้อมูลอาคาร…' : 'โหลดข้อมูลอาคารไม่สำเร็จ ข้อมูลร้านยังใช้งานได้'}</p></section>`;
const landLoading = () => `<section class="panel-section"><div class="section-heading">${heading('venue', 'อาคารในทะเบียน Land')}</div><p class="hint">กำลังโหลดข้อมูลอาคาร…</p></section>`;

/** Overview: the Land hosts holding the most restaurant points (scope = filters). */
function overviewExtras() {
  if (extrasPending()) return landLoading();
  const province = $('province').value;
  const areaIds = province ? new Set([...state.coveredIds].filter(a => areaById(a)?.province === province)) : new Set();
  const p = province ? provinceByCode(province) : null;
  // The Land register's hosts all lie in the covered provinces: a จังหวัด outside them lists none (not every host).
  const hosts = province && !areaIds.size ? [] : landHostsIn(areaIds, {limit: 6});
  return renderLandHostsIn(hosts, {boundary: p ? `host ใน${p.th}` : 'host ใน 7 จังหวัดที่ข้อมูลร้านครอบคลุม'});
}

/** Area / district: the Land hosts there (the chains of the frame, outlets included, are in the profile already). */
function placeExtras(place, areaIds) {
  if (extrasPending()) return landLoading();
  return renderLandHostsIn(landHostsIn(areaIds, {limit: 8}), {boundary: `host ใน${place}`});
}

/** Venue: the Land host that names it (`hosts[].venues`). */
function venueExtras(id) {
  const h = state.venueLand.get(id);
  return h ? renderLandHostsIn([landEntry(h.fp, h)], {title: 'สถานที่นี้ในทะเบียน Land', boundary: `อาคารของ ${h.name}`}) : '';
}

/** Building (display-time join): the Land building most of its rows' points fall in, by the build-time join. */
function buildingExtras() {
  const b = currentBuilding();
  if (!b || !state.land) return '';
  const tally = new Map();
  for (const r of b.rows) for (const rel of state.land.rowLinks.get(r.id) || []) if (rel.rel === 'in') tally.set(rel.building, (tally.get(rel.building) || 0) + 1);
  const best = [...tally].sort((x, y) => y[1] - x[1])[0];
  return best ? renderLandHostsIn([landEntry(best[0])], {title: 'อาคารในทะเบียน Land ที่จุดของร้านเหล่านี้ตก', boundary: 'อาคารที่จุดของร้านในแผงนี้ตกมากที่สุด'}) : '';
}

/** Store: the Land building its point falls in, and — for a row the owner moved to the register — where it is counted. */
function storeExtras(id) {
  const r = rowById(id);
  if (!r) return {};
  const reg = state.register;
  const land = state.land ? renderStoreLand(landOfRow(state.land, id)) : '';
  const register = renderStoreRegister({row: r, register: r.register, targets: reg ? r.registerTargets.map(t => reg.byId.get(t)).filter(Boolean) : []});
  return {extraFacts: land + register};
}

/** Snapshot row ids of the filtered scope (cached per scope). */
function scopeKeySet() {
  if (scopeKeySet.scope !== state.scopeRows) { scopeKeySet.scope = state.scopeRows; scopeKeySet.value = new Set(state.scopeRows.map(r => r.id)); }
  return scopeKeySet.value;
}

/** Other outlets of the same brand in the same province, nearest first when the outlet has a point. */
function sameBrandNear(o, limit = 8) {
  const list = (state.register.byBrand.get(o.brand.id) || []).filter(x => x !== o && x.province && x.province === o.province);
  const total = list.length;
  if (o.hasPoint) {
    const kx = Math.cos((o.latitude * Math.PI) / 180);
    const d = x => (x.hasPoint ? ((x.longitude - o.longitude) * kx) ** 2 + (x.latitude - o.latitude) ** 2 : Infinity);
    list.sort((a, b) => d(a) - d(b));
  }
  return {list: list.slice(0, limit), total, nearest: o.hasPoint};
}

/** The other outlets at the point of the same centre, when the centre has no building of its own on this page (else the building lists them). */
function sameHostOutlets(o) {
  if (!o.hostPoint || (o.host && state.land?.hostById.get(o.host.id)?.fp >= 0)) return [];
  return (state.register.byHostPoint.get(hostKey(o)) || []).filter(x => x !== o).sort((a, b) => a.brand.name.localeCompare(b.brand.name, 'th') || a.name.localeCompare(b.name, 'th'));
}

/** Register views and the Land host view. */
function renderExtraView(mode, id) {
  const reg = state.register;
  if (mode === 'land') {
    const h = currentLand();
    if (!h) return extrasNote();
    const profile = landProfile(state.land, h, {rowsByKey: state.rowById, outletsById: reg?.byId, scopeKeys: scopeKeySet()});
    const inside = new Set(profile.rows.in.map(r => r.id));
    const around = profile.feature ? aroundGeometry(profile.feature.geometry, state.scopeRows, 100, inside) : [];
    return renderLand({land: state.land, profile, around, groups: state.data.groups, venue: state.landVenue.get(h.id) || null, index: state.index,
      chains: chainsOf([...profile.rows.in, ...profile.outlets.in], state.chains, Infinity)});
  }
  if (!reg) return extrasNote();
  if (mode === 'chains') {
    // The directory follows the filters: every chain of the scope, restaurants and outlets together.
    const chains = chainsOf(state.scopeRows, state.chains, Infinity);
    return renderChains({reg, chains, scopeCount: state.scopeRows.length, withPoint: state.scopeRows.filter(hasPoint).length, query: values().search.trim()});
  }
  if (mode === 'company') {
    const company = reg.companyById.get(id);
    if (!company) return extrasNote();
    const outlets = reg.byCompany.get(id) || [];
    return renderCompany({reg, company, chains: chainsOf(outlets, state.chains, Infinity), rows: outlets, withPoint: outlets.filter(o => o.hasPoint).length});
  }
  if (mode === 'outlet') {
    const o = reg.byId.get(id);
    if (!o) return extrasNote();
    return renderOutlet({reg, outlet: o, area: o.area ? areaById(o.area) : null, land: state.land ? landOfOutlet(state.land, o.id) : null, sameBrand: sameBrandNear(o), sameHost: sameHostOutlets(o), group: state.data.groups[o.group] || null, lone: loneLine()});
  }
  return extrasNote();
}

function contextName(at) {
  if (at === 'TH') return LANG === 'en' ? 'Thailand' : 'ประเทศไทย';
  const [code, , district] = at.split('/');
  if (district) {
    const area = districtById(district);
    return (LANG === 'en' ? area?.nameEn : area && `${districtWord(code)}${area.name}`) || district;
  }
  const province = provinceByCode(code);
  return (LANG === 'en' ? province?.en : province?.th) || code;
}

function contextHTML(at) {
  const c = state.context;
  const selected = viewFor(at, c.view);
  loadContext(selected.id, contextFile(selected.id, at));
  return contextSection(c.docs, at, {
    view: c.view, chip: c.chip, nameOf: contextName, lang: LANG, pending: c.loading, failed: c.failed,
    heading: title => `<div class="section-heading"><h3>${esc(title)}</h3></div>`,
  });
}

function loadContext(view, file) {
  const c = state.context;
  if (c.docs.has(file) || c.loading.has(file) || c.failed.has(file)) return;
  c.loading.add(file);
  fetchJSON(file, {timeout: 90000})
    .then(json => {
      const doc = contextDoc(view, json);
      if (!validContext(view, doc)) throw new Error(`Invalid trend file ${file}`);
      c.docs.set(file, doc);
    })
    .catch(error => { c.failed.add(file); if (error.status !== 404) console.warn('Area trend unavailable', error); })
    .finally(() => { c.loading.delete(file); if (state.data) renderPanel(); });
}

// Reading the market (shared shell, js/shell/market.js): the area on screen, or the whole country without one, or the restaurant or outlet that is open.
const market = createMarket({fetchJSON, dataset: 'restaurant'});
/** The chains are counted over every restaurant and outlet of the page there, whatever the filters say: so is the section’s own count. */
function marketView() {
  const {mode, id} = state.panel, r = mode === 'store' ? rowById(id) : mode === 'outlet' ? state.register?.byId.get(id) : mode === 'building' ? currentBuilding()?.rows.find(hasPoint) : null;
  if (r) return hasPoint(r) ? {lon: r.longitude, lat: r.latitude, province: r.province, district: r.district || '', subdistrict: r.area || ''} : {code: r.area ? `${r.province}/S/${r.area}` : r.district ? `${r.province}/D/${r.district}` : r.province};
  const d = mode === 'district' && districtById(id), a = mode === 'area' && areaById(id), province = values().province;
  if (!d && !a && mode !== 'overview') return null;
  const rows = state.data.rows.filter(x => (d ? x.district === d.id : a ? x.area === a.id : !province || x.province === province));
  return {code: d ? `${d.province}/D/${d.id}` : a ? `${a.province}/S/${a.id}` : province || 'TH', own: {listed: true, brands: chainsOf(rows, state.chains, Infinity).map(c => [chainLabel(c), c.count])}};
}

function renderPanel(summary = summarize(state.rows)) {
  const view = $('panel-view');
  const focusedContext = document.activeElement?.closest('#ctx-trend [data-context-view], #ctx-trend [data-trend-chip]');
  const {mode, id} = state.panel;
  renderCrumbs();
  syncEyeToggle();
  let html = '';
  const groups = state.data.groups;
  const meta = state.data.meta || {};
  if (registerMode() || mode === 'land') html = renderExtraView(mode, id);
  else if (mode === 'area') {
    const a = areaById(id);
    const profile = buildAreaProfile(state.scopeRows, id, state.index, groups, {covered: state.coveredIds});
    if (profile) profile.character = areaCharacter(state.data.rows.filter(r => r.area === id), groups, {chainBaseline: chainBaseline()});
    html = renderArea(profile, meta, a ? placeExtras(`${areaWord(a.province)}${a.name}`, [id]) : '');
  } else if (mode === 'district') {
    const d = districtById(id);
    const profile = buildDistrictProfile(state.scopeRows, id, state.index, groups, {covered: state.coveredIds});
    if (profile) profile.character = areaCharacter(state.data.rows.filter(r => r.district === id), groups, {chainBaseline: chainBaseline()});
    html = renderDistrict(profile, densityClassOf, meta, d ? placeExtras(`${districtWord(d.province)}${d.name}`, (d.areas || []).map(a => a.id)) : '');
  }
  else if (mode === 'venue') html = renderVenue(buildVenueProfile(state.scopeRows, state.venueById.get(id), state.index, groups, {hosted: state.hosted.has(id), spatial: venueSpatial(id)}), state.index, meta, venueExtras(id));
  else if (mode === 'building') html = renderBuilding(buildBuildingProfile(currentBuilding(), state.index, groups), {...meta, index: state.index}, buildingExtras());
  else if (mode === 'store') html = renderStore({...buildStoreDetail(rowById(id), {scopeRows: state.scopeRows, index: state.index, groups, building: storeBuilding(id)}), lone: loneLine()}, {...meta, index: state.index}, storeExtras(id));
  state.renderedSig = panelSpatialSig();
  if (!html) {
    const f = values(), province = f.province;
    const overview = buildOverview(state.scopeRows, state.index, {province});
    // The province list is built from the scope being rendered — never from the model the map drew for the previous
    // filters (seen live on 0.6.2: a search listed the provinces of the query before it).
    const pmodel = buildProvinceModelSafe();
    const provinces = province ? [] : pmodel.provinces.filter(p => p.count > 0).sort((a, b) => b.count - a.count).map(p => ({...p, covered: isCoveredProvince(p.code)}));
    const insight = focusMode() === 'explicit' ? summarizeAreaInsight(state.rows, state.index, {coverage: state.coverage, minRows: 1}) : state.insight;
    const chains = chainsOf(state.scopeRows, state.chains, 10);
    const q = f.search.trim().toLocaleLowerCase('th-TH');
    // Chains whose name holds the query: one tap to the chain's page (the search already filtered their rows).
    const searchChains = q ? chainsOf(state.scopeRows, state.chains, Infinity).filter(c => chainLabel(c).toLocaleLowerCase('th-TH').includes(q)).slice(0, 12) : [];
    const noPoint = state.scopeRows.reduce((n, r) => n + (hasPoint(r) ? 0 : 1), 0);
    // A small scope (a search, a chain, a province of a few outlets) is listed in the panel, chain first.
    const {listRows, listTotal} = overviewList(state.scopeRows, {brand: f.brand, query: q, noPoint});
    const brandHead = f.brand ? brandPageHead(f.brand, province) : '';
    const {lens, lensStats, lensChains} = lensFinding(f, insight);
    html = renderOverview({insight, summary, overview, focusMode: focusMode(), classOf: densityClassOf, provinces, meta, coverage: state.coverage, province, extra: overviewExtras(),
      unknownProvince: province ? 0 : (pmodel.unknown ?? state.scopeRows.filter(r => r.kind === 'outlet' && !r.province).length),
      chains, chainTotal: chains.total, noPoint, filtered: activeFilterCount(f) > 0, listRows, listTotal, brandHead, search: f.search.trim(), searchChains, index: state.index,
      lens, lenses: lensesOffered(f), lensStats, lensChains, byFood: overviewFood(f), food: f.food});
    renderMapAha(insight, summary, {noPoint, lens, lensStats});
  } else {
    $('map-aha').hidden = true;
  }
  if (mode === 'overview') html += contextHTML(values().province || 'TH');
  if (mode === 'district') {
    const district = districtById(id);
    if (district) html += contextHTML(`${district.province}/D/${district.id}`);
  }
  view.innerHTML = html;
  market.mount(view, marketView());
  // The panel is rebuilt when an optional file arrives. Keep the active trend control focused.
  if (focusedContext) {
    const {contextView, trendChip} = focusedContext.dataset;
    const selector = contextView ? `[data-context-view="${CSS.escape(contextView)}"]` : `[data-trend-chip="${CSS.escape(trendChip)}"]`;
    view.querySelector(`#ctx-trend ${selector}`)?.focus({preventScroll: true});
  }
  view.dataset.mode = mode;
  $('panel').dataset.mode = mode; // the product heading shows on the overview only (compact head, owner 2026-10-28)
  const key = `${mode}:${id}:${$('province').value}`;
  if (key !== renderPanel.lastKey) $('panel').scrollTop = 0;
  renderPanel.lastKey = key;
}

function renderMapAha(insight, summary = null, {noPoint = 0, lens = null, lensStats = null} = {}) {
  const el = $('map-aha');
  const crumb = `<p class="map-aha-crumb">${esc(breadcrumbText(buildBreadcrumb({province: $('province').value})))}</p>`;
  const brand = $('brand').value ? state.chains?.byKey.get($('brand').value) : null;
  if (brand && summary?.count) {
    // A chain's strip reads chain first: name · rows · provinces (the three-area finding is not the point here).
    const provinces = new Set(state.scopeRows.map(r => r.province).filter(Boolean)).size;
    const lb = brand.logoBrand;
    el.hidden = $('panel').classList.contains('is-open');
    el.innerHTML = `<div>${crumb}<h2>${lb ? brandLogoMarkup(lb, {size: 'xs', className: 'map-aha-logo'}) : ''}${esc(chainLabel(brand))} · ${num(summary.count)} ร้าน</h2><p>${provinces ? `${num(provinces)} จังหวัด` : 'ไม่ระบุจังหวัด'}${noPoint ? ` · ยังไม่มีพิกัด ${num(noPoint)}` : ''}</p></div><button type="button" class="btn" data-action="open-table">รายการ</button>`;
    return;
  }
  if (!insight.areas.length) {
    // No frame holds a row of this scope (a จังหวัด outside the coverage, a chain without points): the strip states
    // the count and why the map is quiet, as the panel's Aha does.
    if (summary?.count) {
      const f = values();
      const why = noPoint === summary.count ? 'ยังไม่มีพิกัดในทะเบียน จึงยังไม่อยู่บนแผนที่' : f.province ? 'ไม่มีแขวง/ตำบลที่นี่ — ข้อมูลร้านครอบคลุม 7 จังหวัด · หมุด = ร้านที่มีพิกัด' : 'หมุด = ร้านที่มีพิกัด';
      el.hidden = $('panel').classList.contains('is-open');
      el.innerHTML = `<div>${crumb}<h2>${num(summary.count)} ร้าน${f.brand ? ` · ${esc(chainLabel(state.chains?.byKey.get(f.brand)) || '')}` : f.search ? ` · “${esc(f.search.trim())}”` : ''}</h2><p>${esc(why)}</p></div><button type="button" class="btn" data-action="open-table">รายการ</button>`;
      return;
    }
    el.hidden = true; return;
  }
  const mode = focusMode();
  el.hidden = $('panel').classList.contains('is-open');
  const names = insight.areas.map(a => esc(a.name)).join(' · ');
  el.innerHTML = mode === 'explicit'
    ? `<div>${crumb}<h2>กำลังสำรวจ ${num(insight.areas.length)} พื้นที่</h2><p>${num(insight.count)} ร้าน</p></div><button type="button" class="btn" data-action="clear-focus">ดูทุกพื้นที่</button>`
    : `<div>${crumb}<h2>${lens === 'chains' && lensStats?.share != null ? `เครือ 200+ สาขา ${dec(lensStats.share)}% ของร้านใน ${num(insight.areas.length)} พื้นที่` : lens === 'premium' && insight.mode !== 'density' ? `ร้าน 1,000+ บาท ${dec(insight.share)}% อยู่ใน ${num(insight.areas.length)} พื้นที่` : insight.mode === 'density' ? `${dens(insight.density)} ร้าน/ตร.กม. ใน ${num(insight.areas.length)} พื้นที่ที่แน่นที่สุด` : `${num(Math.round(insight.share))}% ของร้านอยู่ใน ${num(insight.areas.length)} พื้นที่`}</h2><p>${names}</p></div>${mode === 'auto'
      ? '<button type="button" class="btn" data-action="clear-focus">ดูทุกพื้นที่</button>'
      : '<button type="button" class="btn primary" data-action="explore-top">โฟกัส</button>'}`;
}

function pushHistory() { state.history.push({...state.panel, area: state.selectedArea, district: state.selectedDistrict, building: state.buildingSel}); if (state.history.length > 20) state.history.shift(); }

function goBack() {
  // Every level change is a browser history entry (citymeter-shell): go up the way the browser's button does.
  if (state.panel.mode !== 'building' && nav.canGoBack()) { nav.back(); return; }
  const previous = state.history.pop();
  if (!previous) { state.selectedArea = ''; state.selectedDistrict = ''; state.panel = overviewPanel(); update({fit: true}); return; }
  const fit = previous.area !== state.selectedArea || previous.district !== state.selectedDistrict;
  const wasExtra = registerMode() || state.panel.mode === 'land';
  state.selectedArea = previous.area || ''; state.selectedDistrict = previous.district || '';
  if (previous.mode === 'building') state.buildingSel = previous.building || null;
  state.panel = {mode: previous.mode, id: previous.id};
  // Register and Land views frame their own selection; leaving one re-frames the snapshot view it returns to.
  if (registerMode() || state.panel.mode === 'land') { update(); frameExtras(); state.lastPreset = cameraPreset(); return; }
  if (wasExtra && state.loaded && (state.panel.mode === 'venue' || state.panel.mode === 'store')) {
    update();
    const r = state.panel.mode === 'store' ? rowById(state.panel.id) : null;
    if (state.panel.mode === 'venue' || hasPoint(r)) frameVenue();
    state.lastPreset = cameraPreset();
    return;
  }
  update({fit: fit || wasExtra});
}

function selectArea(id, {fromMap = false} = {}) {
  const area = areaById(id);
  if (!area) return;
  if (state.panel.mode !== 'area' || state.panel.id !== id) pushHistory();
  state.selectedArea = id; state.selectedDistrict = '';
  state.focusAreaIds = [];
  state.panel = {mode: 'area', id};
  update();
  if (!fromMap) openMobilePanel();
  if (state.loaded) fitFeature(area.feature, {maxZoom: 17.5});
}

function selectDistrict(id) {
  const d = districtById(id);
  if (!d) return;
  if (state.panel.mode !== 'district' || state.panel.id !== id) pushHistory();
  state.selectedDistrict = id; state.selectedArea = '';
  state.focusAreaIds = [];
  state.panel = {mode: 'district', id};
  update();
  openMobilePanel();
  if (state.loaded) fitFeature(d.feature, {maxZoom: 16});
}

function selectStore(id, {fly = true, showPopup = false, fromPin = false} = {}) {
  const r = rowById(id);
  if (!r) return;
  if (r.kind === 'outlet') { selectOutlet(id, {fromMap: fromPin}); return; }
  if (waitFor([r], () => selectStore(id, {fly, showPopup, fromPin}))) return;
  if (state.panel.mode !== 'store') pushHistory();
  state.panel = {mode: 'store', id};
  state.selectedId = id;
  renderPanel();
  syncList();
  saveURL();
  if (state.loaded) { updatePins(); updateSpatialLayers(); state.pins?.select(id); }
  if (hasPoint(r) && state.loaded) {
    if (fly || cameraPreset() !== state.lastPreset) frameVenue();
    state.lastPreset = cameraPreset();
    state.popup?.remove(); state.popup = null;
    if (showPopup && !mobilePortrait()) {
      // Brand first (owner 2026-10-29): logo · เครือ, then the branch / rest of the name, then type and rating.
      const wrap = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p');
      const parts = entryParts(r);
      wrap.innerHTML = brandLogoMarkup(r.brand, {size: 'sm', className: 'popup-logo'});
      h.textContent = parts.primary;
      if (parts.secondary) { const s = document.createElement('span'); s.className = 'entry-branch'; s.textContent = ` ${parts.secondary}`; h.append(s); }
      p.textContent = [r.type || state.data.groups[r.group]?.th || 'ไม่ระบุประเภท', Number.isFinite(r.rating) ? `★ ${dec(r.rating)}` : ''].filter(Boolean).join(' · ');
      wrap.append(h, p);
      state.popup = new maplibregl.Popup({maxWidth: '280px', offset: 14, closeButton: true}).setLngLat([r.longitude, r.latitude]).setDOMContent(wrap).addTo(state.map);
    }
  }
  if (!fromPin || mobilePortrait()) openMobilePanel();
  announce(`เลือก ${r.name}`);
}

function selectVenue(id) {
  const v = state.venueById.get(id);
  if (!v || waitFor(state.data.rows.filter(r => r.venue === v), () => selectVenue(id))) return;
  pushHistory();
  state.panel = {mode: 'venue', id};
  state.selectedId = '';
  state.pins?.select('');
  renderPanel();
  syncList();
  saveURL();
  if (state.loaded) { updatePins(); updateSpatialLayers(); frameVenue(); state.lastPreset = cameraPreset(); }
  openMobilePanel();
}

/**
 * A building the map draws, opened from a click (or the store panel): the rows whose display
 * points fall inside it. The camera stays (the building is where the user is looking).
 */
function selectBuilding(key) {
  const b = state.join?.buildings.get(key);
  const rows = state.join?.byBuilding.get(key) || [];
  if (!b || !rows.length) return;
  if (state.panel.mode !== 'building' || state.panel.id !== key) pushHistory();
  state.buildingSel = {key, kind: b.kind, footprint: b, rows, height: b.height};
  state.panel = {mode: 'building', id: key};
  state.selectedId = '';
  state.pins?.select('');
  state.popup?.remove(); state.popup = null;
  renderPanel();
  syncList();
  saveURL();
  if (state.loaded) { updatePins(); updateSpatialLayers(); if (buildingFocus()) frameVenue(); state.lastPreset = cameraPreset(); }
  openMobilePanel();
  announce(`อาคารที่จุดของร้านตก ${num(rows.length)} ร้าน`);
}

/* ---------- chain register and Land host selection ---------- */

/** Open a register / Land view: the panel, the list, the URL, then the map (and the camera when asked). */
function openExtra(panel, {frame = true, fromMap = false, text = ''} = {}) {
  if (state.panel.mode !== panel.mode || state.panel.id !== panel.id) pushHistory();
  state.panel = panel;
  state.selectedId = '';
  state.pins?.select('');
  state.popup?.remove(); state.popup = null;
  renderPanel();
  syncList();
  saveURL();
  if (state.loaded) {
    updatePins(); updateSpatialLayers();
    if (frame) frameExtras();
    state.lastPreset = cameraPreset();
  }
  if (!fromMap || mobilePortrait()) openMobilePanel();
  if (text) announce(text);
}

function openChains() {
  if (!state.chains) return;
  openExtra({mode: 'chains', id: ''}, {text: `เครือร้าน ${num(state.chains.total)} เครือ`});
}
/** A chain is the brand filter (0.7.0): one page for its restaurants and outlets together. */
function selectChain(id) { filterBrand(id); }
function selectCompany(id) {
  const c = state.register?.companyById.get(id);
  if (c) openExtra({mode: 'company', id}, {text: c.name});
}
function selectOutlet(id, {fromMap = false} = {}) {
  const o = state.register?.byId.get(id);
  if (o && waitFor([o], () => selectOutlet(id, {fromMap}))) return;
  if (o) openExtra({mode: 'outlet', id}, {fromMap, text: `เลือก ${o.brand.name}${o.name && o.name !== o.brand.name ? ` ${o.name}` : ''}`});
}
/** The sign of a centre whose point outlets stand at: the only outlet, the centre's own building with everything in it, or the first outlet with the others listed. */
function selectHostGroup(g) {
  const land = g.outlets.length > 1 && g.host ? state.land?.hostById.get(g.host.id) : null;
  if (land && land.fp >= 0) { if (state.panel.mode !== 'land' || state.panel.id !== land.id) selectLand(land.id, {fromMap: true}); return; }
  const o = [...g.outlets].sort((a, b) => a.brand.name.localeCompare(b.brand.name, 'th'))[0];
  if (state.panel.mode !== 'outlet' || !g.outlets.some(x => x.id === state.panel.id)) selectOutlet(o.id, {fromMap: true});
}
function selectLand(id, {fromMap = false} = {}) {
  const h = state.land?.hostById.get(id);
  if (h && waitFor([{longitude: h.lon, latitude: h.lat}], () => selectLand(id, {fromMap}))) return;
  if (h) openExtra({mode: 'land', id}, {fromMap, text: `${h.name} · ${num(landRows(id).length)} ร้านในอาคาร`});
}

/** Points of the register selection on the map (outlets with a selected coordinate). */
function registerSelection() {
  const reg = state.register, {mode, id} = state.panel;
  if (!reg) return {show: false};
  if (mode === 'chains') { const pts = (state.scopeOutlets || []).filter(o => o.hasPoint); return {show: pts.length > 0, selection: state.scopeAllOutlets ? {} : {ids: pts.map(o => o.index)}, count: pts.length}; }
  if (mode === 'company') { const c = reg.companyById.get(id); return c ? {show: true, selection: {company: c.index}, count: (reg.byCompany.get(id) || []).filter(o => o.hasPoint).length} : {show: false}; }
  if (mode === 'outlet') { const o = reg.byId.get(id); return o ? {show: true, selection: {brand: o.brand.index}, selectedIndex: o.hasPoint ? o.index : null, count: (reg.byBrand.get(o.brand.id) || []).filter(x => x.hasPoint).length} : {show: false}; }
  if (mode === 'land') {
    const h = currentLand();
    const ids = h && h.fp >= 0 ? (state.land.outletsByBuilding.get(h.fp) || []).map(k => reg.byId.get(k)).filter(o => o?.hasPoint).map(o => o.index) : [];
    return {show: ids.length > 0, selection: {ids}, count: ids.length};
  }
  // A scope the user narrowed to a chain or a search, or one with outlets but no restaurant rows (a province outside
  // the covered seven, a chain-only brand): its outlets show at every zoom — they are what there is to see.
  const f = values();
  const narrowed = Boolean(f.brand) || (Boolean(f.search.trim()) && (state.scopeOutlets || []).length <= 2000) || ((state.scopeOutlets || []).length && !(state.scopeRestaurants || []).length);
  if (narrowed && (state.scopeOutlets || []).length) {
    const pts = state.scopeOutlets.filter(o => o.hasPoint);
    return {show: pts.length > 0, selection: state.scopeAllOutlets ? {} : {ids: pts.map(o => o.index)}, count: pts.length, scoped: true};
  }
  return {show: false};
}

/** The Land host whose building an open outlet's point falls in (drawn in the data colour), or null. */
function outletLand() {
  if (state.panel.mode !== 'outlet' || !state.land) return null;
  const rel = landOfOutlet(state.land, state.panel.id);
  return rel && rel.rel === 'in' ? rel.hosts[0] || null : null;
}

/** Massing focus around an open store (0.8.4): a 250 m box around its point beside the area focus, so the building it
 * falls in is drawn, joined and highlighted wherever the store was opened from (search, a list, another area). */
function storeRegion() {
  if (state.panel.mode !== 'store' || storeLand()) return null;
  const r = rowById(state.panel.id);
  return r && hasPoint(r) ? LOOK.around([[r.longitude, r.latitude]]) : null;
}

/** Massing focus around an open outlet: its Land building, else a 250 m box around the point. */
function outletRegion(landFeatures = []) {
  if (state.panel.mode !== 'outlet') return null;
  if (outletLand() && landFeatures.length) return landRegionFor(landFeatures);
  const o = state.register?.byId.get(state.panel.id);
  return o?.hasPoint ? LOOK.around([[o.longitude, o.latitude]]) : null;
}

/** Register directory / brand / company views: when zoomed in, the แขวง/ตำบล under the map centre carries the
 * full massing, so the buildings around the outlets read like the snapshot's own focus. */
const REGISTER_FOCUS_ZOOM = 13.5;
function registerFocusKey() {
  const map = state.map;
  if (!map || !state.index || !registerMode() || state.panel.mode === 'outlet' || map.getZoom() < REGISTER_FOCUS_ZOOM) return '';
  state.locateArea ||= areaLocator(state.index);
  return state.locateArea(map.getCenter().toArray()) || '';
}
function registerFocusFeatures() {
  const id = registerFocusKey();
  state.registerFocus = id;
  const a = id ? areaById(id) : null;
  return a?.feature ? [a.feature] : [];
}

/** Scoped outlets with a point inside the current view (the pins the register layer draws from city zoom). */
/** Outlet pins of the scope are hidden at this zoom (shown from city zoom unless the scope is outlets only). */
function outletPinsHidden() {
  if (registerMode() || !(state.scopeOutlets || []).length || !state.showRegister) return false;
  return !registerSelection().scoped && (state.map?.getZoom?.() ?? 0) < REGISTER_MIN_ZOOM;
}
function outletsInViewCount() {
  const map = state.map, list = state.scopeOutlets || [];
  if (!map || !list.length || !state.showRegister || outletPinsHidden()) return 0;
  const b = map.getBounds(); let n = 0;
  for (const o of list) if (o.hasPoint && b.contains([o.longitude, o.latitude])) n++;
  return n;
}

/** Register dots are on screen: a selection (every zoom), or every outlet from city zoom. */
const registerDotsShown = () => Boolean(state.registerLayer) && (registerSelection().show || (state.showRegister && (state.map?.getZoom?.() ?? 0) >= REGISTER_MIN_ZOOM));

/** Camera for register / Land views: the outlet, the brand's or company's outlets, the whole register, or the host building. */
function frameExtras({instant = false} = {}) {
  if (!state.loaded) return;
  const map = state.map, {mode, id} = state.panel, reg = state.register;
  const anim = animate() && !instant;
  if (mode === 'land') { frameVenue({instant}); return; }
  if (!reg) return;
  if (mode === 'outlet') {
    frameVenue({instant});
    return;
  }
  const outlets = mode === 'company' ? reg.byCompany.get(id) || [] : (state.scopeOutlets || []).length ? state.scopeOutlets : reg.outlets;
  const pts = outlets.filter(o => o.hasPoint);
  if (!pts.length) return;
  let w = 180, e = -180, s = 90, n = -90;
  for (const o of pts) { if (o.longitude < w) w = o.longitude; if (o.longitude > e) e = o.longitude; if (o.latitude < s) s = o.latitude; if (o.latitude > n) n = o.latitude; }
  const b = new maplibregl.LngLatBounds([w, s], [e, n]);
  const wide = n - s > 0.3 || e - w > 0.3;
  fitPitched(map, b, {preset: wide || !state.view3d || sheetOpen() ? 'plan' : 'model', padding: cameraPadding(), maxZoom: 15.5, minZoom: 4.5, animate: anim});
}

/* ---------- spatial join (display points × drawn buildings) ---------- */

const hostVenueIds = f => { const v = f.properties?.venue_ids; if (Array.isArray(v)) return v; try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
const polygonsOf = f => (f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : []);

/**
 * Join the scope's display points to the buildings on the map (focus-tier OSM footprints and the
 * official host buildings drawn now). Recomputed only when either side changes.
 */
function refreshJoin() {
  if (!state.loaded) return false;
  const osm = state.massing?.buildings() || [];
  // LOD2 parts sit inside their footprint: the join counts the footprint once (a mall with 7 parts is 1 building).
  const hosts = (state.buildings?.displayedFeatures() || []).filter(f => f.properties?.geometry_role !== 'host_building_part_not_shop_unit');
  const key = `${state.massing?.version ?? 0}|${hosts.map(f => f.id ?? f.properties?.host_id).join(',')}|${state.scopeKey}`;
  if (key === refreshJoin.key && state.join) return false;
  refreshJoin.key = key;
  const footprints = [
    ...osm.map(b => ({key: `osm:${b.id}`, kind: 'osm', ref: b.id, outer: b.outer, holes: b.holes, bbox: b.bbox, height: b.height, base: b.base, osmId: b.osmId})),
    ...hosts.flatMap(f => polygonsOf(f).map((poly, j) => ({key: `host:${f.id ?? f.properties?.host_id}:${j}`, kind: 'host', outer: poly[0], holes: poly.slice(1),
      venueIds: hostVenueIds(f), height: Number(f.properties?.display_height_m) || null}))),
  ];
  let w = Infinity, so = Infinity, e = -Infinity, n = -Infinity;
  for (const b of footprints) for (const [x, y] of b.outer) { if (x < w) w = x; if (x > e) e = x; if (y < so) so = y; if (y > n) n = y; }
  const rows = footprints.length ? state.scopeRows.filter(r => r.longitude >= w && r.longitude <= e && r.latitude >= so && r.latitude <= n) : [];
  const join = joinRows(footprints, rows);
  const venueKeys = venueBuildings(join, {hosted: state.hosted});
  state.join = {...join, venueKeys, keyVenues: buildingVenues(venueKeys)};
  return true;
}

/** Venue panel: the venue's buildings on screen and the other rows whose points fall there. */
function venueSpatial(id) {
  if (!state.join || !id) return null;
  const sp = venueNeighbours(id, state.join, state.join.venueKeys);
  return sp.buildings ? sp : null;
}

/** The building of a shop that stands alone, and the words that say how it was found (js/lone-building.js). */
const lone = createLoneBuilding({buildings: () => state.massing?.buildings() || [], version: () => state.massing?.version ?? 0, lang: LANG, again: () => { if (state.loaded) applyJoin(); }});
/** How the building of the open store or outlet was found: null in a venue, on a checked mall site, in a building of the Land register, without a point and without a map; undefined while the buildings there are read. */
function loneState() {
  const at = openPoint();
  if (!at || !state.massing || inMall() || storeLand() || outletLand()) return null;
  return lone.stateOf(state.panel.id, at, {inside: Boolean(state.join?.byRow.get(state.panel.id)), sited: !siteAwaited()});
}
/** The line of the panel about it; '' without one. */
const loneLine = () => { const s = loneState(); return s === null ? '' : lone.words(s); };

/** Store panel: the drawn building its display point falls in (and how many other rows share it). */
function storeBuilding(id) {
  const key = state.join?.byRow.get(id);
  if (!key) return null;
  return {key, others: Math.max(0, (state.join.byBuilding.get(key) || []).length - 1)};
}

/** What the open panel shows from the join — re-render only when this changes. */
function panelSpatialSig() {
  const {mode, id} = state.panel;
  if (mode === 'venue') { const sp = venueSpatial(id); return sp ? `${sp.buildings}|${sp.own}|${sp.others.map(r => r.id).join(',')}` : ''; }
  if (mode === 'store') { const b = storeBuilding(id), l = loneState(); return `${b ? `${b.key}|${b.others}` : ''}|${l === null ? '' : l ? `${l.how}${l.distanceM || ''}` : 'reading'}`; }
  if (mode === 'outlet') { const l = loneState(); return l === null ? '' : l ? `${l.how}${l.distanceM || ''}` : 'reading'; }
  return '';
}

/**
 * The building an open store's or outlet's point falls in (0.8.4, at the owner's request of 2026-11-03): when the point is in no Land building and the store's venue has no official host building, the
 * drawn OpenStreetMap building it falls in (display-time join, ground-standing first) — the whole building: every part
 * of a building OpenStreetMap maps with parts, else the footprint and the parts stacked on it (wholeBuilding) — as
 * massing ids. It is the building being looked at: data colour, two-point camera and x-ray, like a Land building.
 */
function pointBuildingIds() {
  const {mode, id} = state.panel;
  if (!['store', 'outlet'].includes(mode) || !state.join || storeLand() || outletLand()) return [];
  const v = mode === 'store' ? currentVenue() : null;
  if (v && state.hosted.has(v.id)) return [];
  // The point falls in no drawn building: the nearest one stands for it when the shop stands alone (js/lone-building.js).
  const near = state.join.byRow.get(id) ? null : loneState(), stood = near?.how === 'nearest' ? `osm:${near.pieceId}` : state.join.byRow.get(id), key = `${mode}|${id}|${stood || ''}`;
  const memo = pointBuildingIds.memo;
  if (memo && memo.join === state.join && memo.key === key) return memo.ids;
  const b = state.join.buildings.get(stood);
  const ids = b && b.kind === 'osm' ? wholeOf(b) : [];
  pointBuildingIds.memo = {join: state.join, key, ids};
  return ids;
}
/** Massing ids of the whole building a joined OSM footprint belongs to (js/building-join.js#wholeBuilding). */
const wholeOf = b => wholeBuilding(b, state.join, state.massing?.outlines?.() || []).map(x => x.ref);

/** OSM buildings drawn in the data colour: the building / venue / shop being looked at, else the venues of the focused rows. */
function highlightIds() {
  const j = state.join;
  if (!j) return [];
  const refs = keys => keys.map(k => j.buildings.get(k)).filter(b => b?.kind === 'osm').map(b => b.ref);
  // A Land host draws its own data: no OSM building in the data colour beside it.
  if (currentLand()) return [];
  const own = pointBuildingIds();
  // A register view draws its own data; an outlet still shows the building its point falls in.
  if (registerMode()) return own;
  const b = currentBuilding();
  if (b) return b.kind === 'osm' ? wholeOf(j.buildings.get(b.key) || b.footprint) : [];
  const v = currentVenue();
  if (state.panel.mode === 'venue') return v && !state.hosted.has(v.id) ? refs(j.venueKeys.get(v.id) || []) : [];
  if (state.panel.mode === 'store') return [...new Set([...own, ...(v && !state.hosted.has(v.id) ? refs(j.venueKeys.get(v.id) || []) : [])])];
  const venues = new Set(detailRows().map(r => r.venue?.id).filter(id => id && !state.hosted.has(id)));
  return refs([...venues].flatMap(id => j.venueKeys.get(id) || []));
}

/** The data colour of the building being looked at (LDS map.activeLayer) and its outline, read from the theme. */
const hostColors = () => { const css = getComputedStyle(document.documentElement); return {fill: css.getPropertyValue('--map-active-layer').trim(), stroke: css.getPropertyValue('--map-selected-stroke').trim()}; };

function applyJoin() {
  refreshJoin();
  lone.sign(loneState());
  const n = state.massing?.setHighlight(highlightIds()) || 0;
  // The legend's "อาคารของสถานที่" entry shows whenever a building is drawn in the data colour.
  const site = (state.campus?.features() || []).length > 0;
  state.blueBuildings = (state.lit?.features() || []).length > 0 || site || n > 0 || (state.buildings?.displayedFeatures() || []).length > 0 || (state.landBuildings?.displayedFeatures() || []).length > 0;
  document.querySelector('.map-panel')?.classList.toggle('has-venue-building', state.blueBuildings);
  const label = $('legend-building-label');
  if (label) label.textContent = site ? 'อาคารของศูนย์ทั้งไซต์' : currentLand() || outletLand() || storeLand() ? 'อาคารในทะเบียน Land' : loneState()?.how === 'nearest' ? (LANG === 'en' ? 'Building nearest to the pin' : 'อาคารที่ใกล้หมุดที่สุด') : currentBuilding() || pointBuildingIds().length ? 'อาคารที่เปิดอยู่' : 'อาคารของสถานที่';
  if (['venue', 'store', 'outlet'].includes(state.panel.mode) && panelSpatialSig() !== state.renderedSig) renderPanel();
  // The building of a store or outlet is known only after the join (0.8.4): when it changes, the occlusion scene and
  // the x-ray follow at once — a store re-renders its panel, which redraws them; an outlet does not (seen live:
  // S&P Sathorn Square's tower stayed behind its neighbour).
  const own = pointBuildingIds(), fk = `${state.panel.mode}|${state.panel.id}|${own.join(',')}`;
  if (fk !== applyJoin.focusKey) {
    applyJoin.focusKey = fk;
    syncEyeToggle(); // มุมสถาปนิก becomes available once the building is known
    if (own.length) {
      state.massing?.setScene(cameraPreset() === 'eye' ? 'eye' : 'default', focusTargets());
      state.xray?.update(litShapes(), {colors: hostColors()});
    }
  }
  // A name-only venue's blocks are known only after the join: frame them under the two-point camera once per venue.
  const vk = state.panel.mode === 'venue' ? `${state.panel.mode}|${state.panel.id}|${state.scopeKey}` : '';
  if (vk && vk !== applyJoin.framed && buildingFocus() && cameraPreset() !== state.lastPreset && !state.map.isMoving()) {
    applyJoin.framed = vk; frameVenue(); state.lastPreset = cameraPreset();
  }
  // A store's or outlet's own building is known after the join too: it is framed once (js/look.js).
  refitOpen();
  syncCorners();
}

/** Massing focus region of a venue: its rows' cluster (+ official host rings) with a buffer. */
function venueRegionFor(v, hostFeatures) {
  if (venueRegionFor.key === `${v.id}|${state.scopeKey}|${hostFeatures.length}`) return venueRegionFor.value;
  const points = state.scopeRows.filter(r => r.venue?.id === v.id && hasPoint(r)).map(r => [r.longitude, r.latitude]);
  for (const f of hostFeatures) for (const ring of outerRings(f)) points.push(...ring);
  venueRegionFor.key = `${v.id}|${state.scopeKey}|${hostFeatures.length}`;
  venueRegionFor.value = LOOK.around(venueRegion(points, {bufferM: 0}));       // its core: a row whose point lies far away does not stretch it
  return venueRegionFor.value;
}

/** What is open stands in a mall: on a checked site, in a venue the store's name says, or in a shopping centre of the register. */
const inMall = () => (state.campus?.features() || []).length > 0 || Boolean(currentVenue()) || [storeLand(), outletLand()].some(h => h?.ds === 'shopping');
/** Whether the map is still looking for a checked mall site at the open store or outlet. */
const siteAwaited = () => Boolean(openPoint()) && Boolean(state.campus) && campusPlaces().some(p => state.campus.stateOf(p.id) === undefined);
/** The building of what is open when it stands alone; [] in a mall, and while it is not known which of the two it is. */
const loneTargets = () => (inMall() || siteAwaited() ? [] : focusTargets());
/** The middle of the box of some points, or null. */
const middleOf = points => { if (!points.length) return null; const xs = points.map(p => p[0]), ys = points.map(p => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
/**
 * The camera of the family for an open store, outlet or building (js/look.js). In a mall, and while its building is not known, its point is
 * seen with the neighbourhood in view; one that stands alone is framed by its building: walls, roof and its own point. False: nothing of the
 * kind is open, or a phone is to frame the building in the strip above its sheet (frameVenue).
 */
function frameOpen({instant = false} = {}) {
  const key = `${state.panel.mode}|${state.panel.id}`, preset = cameraPreset(), own = openPoint(), at = own || (state.panel.mode === 'building' ? middleOf(focusTargets().flatMap(t => t.ring)) : null);
  if (!at) return false;
  const was = state.framed?.key === key ? state.framed : null, targets = loneTargets(), lone = targets.length > 0 && preset !== 'plan', anim = animate() && !instant;
  state.framed = {key, lone, targets: targets.length};
  if (lone && mobilePortrait()) return false;
  if (lone) frameSolid(targets, {preset, ...LOOK.frameOnOpen('lone'), points: own ? [own] : [], animate: anim});
  else framePoint(state.map, at, {preset, zoom: LOOK.open.zoom, exact: !was || was.lone || !state.moved, offset: sheetOffset(), animate: anim});
  return true;
}

/** The walls and the roof of some buildings (`{ring, height}`) and the ground `points` inside the padded view; `side`: the share of the view kept free on each side of a building of its own, which is framed with its roof however tall it is, because its pin stands there. */
function frameSolid(targets, {preset, maxZoom, points = [], side = 0, animate: anim = animate()} = {}) {
  const map = state.map, ground = [...targets.flatMap(t => t.ring), ...points].map(([lng, lat]) => [lng, lat, 0]);
  const roof = targets.flatMap(t => t.ring.map(([lng, lat]) => [lng, lat, t.height]));
  const bounds = ground.reduce((b, p) => b.extend([p[0], p[1]]), new maplibregl.LngLatBounds([ground[0][0], ground[0][1]], [ground[0][0], ground[0][1]]));
  const {clientHeight: h, clientWidth: w} = map.getContainer(), free = Math.max(48, Math.round(w * side));
  const padding = {top: Math.round(h * Math.max(side, preset === 'eye' ? 0.12 : 0.1)), bottom: Math.max(48, Math.round(h * side)), left: free, right: free};
  const foot = fitPitched(map, bounds, {preset, points: ground, padding, maxZoom, minZoom: 14.5, apply: false});
  fitPitched(map, bounds, {preset, points: [...ground, ...roof], padding, maxZoom, minZoom: side ? 14.5 : Math.max(14.5, (foot?.zoom ?? maxZoom) - 1), animate: anim});
}

/** The building, or the answer that no checked site stands there, came after the camera did: frame it, unless the reader has moved the map. */
function refitOpen(tries = 20) {
  const f = state.framed;
  clearTimeout(refitOpen.timer);
  if (!f || f.targets || state.moved || f.key !== `${state.panel.mode}|${state.panel.id}`) return;
  if (loneTargets().length) { frameVenue(); state.lastPreset = cameraPreset(); }
  else if (tries > 0 && siteAwaited()) refitOpen.timer = setTimeout(refitOpen, 500, tries - 1);
}
/** What the x-ray draws of the building being looked at: with the corner of the buildings round it (js/look.js). */
const litShapes = () => focusBuildingFeatures().map(({_ring, ...f}) => state.shaper.shaped(f));
/** The buildings of a checked site, with the same corner on the map. */
const paintSite = () => state.map.getSource(CAMPUS_LAYER)?.setData({type: 'FeatureCollection', features: (state.campus?.features() || []).map(({_ring, ...f}) => state.shaper.shaped(f))});
/** Another zoom step has another corner: the lit buildings are drawn again with it. */
function syncCorners() {
  if (state.shaper.step() === state.shapedAt) return;
  state.shapedAt = state.shaper.step();
  state.buildings?.update(); state.landBuildings?.update(); paintSite();
  state.xray?.update(litShapes(), {colors: hostColors()});
}

/**
 * Frame the venue: its host building(s) when the data set has them (footprint and
 * roof vertices inside the padded viewport); otherwise the bounds of the rows that
 * name it (a name-based list can span far apart — the frame says so by its size).
 */
function frameVenue({instant = false} = {}) {
  const map = state.map, preset = cameraPreset(), v = currentVenue(), h = currentLand();
  if (frameOpen({instant})) return;
  if (!v && !h && !buildingFocus()) return;
  const targets = focusTargets();
  if (targets.length && preset !== 'plan') {
    // The focus building, footprint and roof inside the padded viewport, under the two-point camera (owner 22:03:
    // always, phones included — the sheet's height pads the bottom so the building sits above it).
    const ground = targets.flatMap(t => t.ring.map(([lng, lat]) => [lng, lat, 0]));
    const roof = targets.flatMap(t => t.ring.map(([lng, lat]) => [lng, lat, t.height]));
    const bounds = ground.reduce((b, p) => b.extend([p[0], p[1]]), new maplibregl.LngLatBounds([ground[0][0], ground[0][1]], [ground[0][0], ground[0][1]]));
    const ch = map.getContainer().clientHeight, phone = mobilePortrait();
    const sheet = sheetOpen() ? Math.max(0, Math.round(window.innerHeight - $('panel').getBoundingClientRect().top)) || Math.round(ch * 0.5) : 0;
    if (phone) {
      // A phone fits the building (footprint and roof) to the strip of map between its chip row and its half
      // sheet (at the owner's request): the strip is the camera's padding, so the centre sits
      // in it, and the fit is tested against the same strip plus a small margin.
      const strip = {top: 104, bottom: sheet + 16, left: 0, right: 0};
      const padding = {top: 6, bottom: 6, left: 20, right: 20};
      const foot = fitPitched(map, bounds, {preset, points: ground, padding, shift: strip, maxZoom: 17.6, minZoom: 14.5, apply: false});
      const minZoom = Math.max(14.5, (foot?.zoom ?? 17.6) - 1);
      fitPitched(map, bounds, {preset, points: [...ground, ...roof], padding, shift: strip, maxZoom: 17.6, minZoom, animate: animate() && !instant});
      return;
    }
    const padding = {top: Math.round(ch * (preset === 'eye' ? 0.12 : 0.1)), bottom: 48, left: 48, right: 48};
    const foot = fitPitched(map, bounds, {preset, points: ground, padding, maxZoom: 17.6, minZoom: 14.5, apply: false});
    const minZoom = Math.max(14.5, (foot?.zoom ?? 17.6) - 1);
    fitPitched(map, bounds, {preset, points: [...ground, ...roof], padding, maxZoom: 17.6, minZoom, animate: animate() && !instant});
    return;
  }
  if (h) {
    // Plan / phone: the Land building's outline (or its source point when the building is not drawn).
    const f = state.land.buildings.get(h.fp);
    if (!f) { framePoint(map, [h.lon, h.lat], {preset, zoom: 17, offset: sheetOffset(), animate: animate() && !instant}); return; }
    const [w, s, e, n] = geometryBounds(f.geometry);
    fitPitched(map, new maplibregl.LngLatBounds([w, s], [e, n]), {preset: sheetOpen() || mobilePortrait() ? 'plan' : preset, padding: cameraPadding(), maxZoom: 17.5, minZoom: 14, animate: animate() && !instant});
    return;
  }
  const rs = state.scopeRows.filter(r => r.venue?.id === v.id && hasPoint(r));
  if (state.panel.mode !== 'venue') return;
  if (!rs.length) return;
  const b = new maplibregl.LngLatBounds();
  rs.forEach(r => b.extend([r.longitude, r.latitude]));
  const wide = b.getNorth() - b.getSouth() > 0.2 || b.getEast() - b.getWest() > 0.2;
  fitPitched(map, b, {preset: wide || sheetOpen() || !state.view3d ? 'plan' : 'model', padding: cameraPadding(), maxZoom: 17, minZoom: 9, animate: animate() && !instant});
}

/** Focus the top three areas of the current scope (auto mode; URL stays clean). */
function exploreTop() { state.autoFocus = true; state.focusAreaIds = []; update({fit: true}); closeMobilePanel(); }
/** Show every area with detail (no quiet context) — ?areas=all. */
function clearFocus() { state.autoFocus = false; state.focusAreaIds = []; update({fit: true}); }

function selectProvince(code) {
  const c = provinceCodeFrom(code);
  if (!c) return;
  $('province').value = c;
  state.selectedArea = ''; state.selectedDistrict = '';
  state.focusAreaIds = [];
  state.panel = overviewPanel();
  state.history = [];
  update({fit: true});
  announce(`จังหวัด${provinceByCode(c)?.th || c}`);
}

function resetToOverview({fit = true} = {}) {
  state.focusAreaIds = [];
  state.selectedArea = ''; state.selectedDistrict = '';
  state.panel = overviewPanel();
  state.history = [];
  update({fit});
}

function clearFilter(key) {
  if (key === 'all') { $('filters').reset(); resetToOverview(); return; }
  if (FIELDS.includes(key)) $(key).value = '';
  update({fit: key !== 'search'});
}

/** The chain key of any brand id: a sheet-1 candidate maps to its register brand (national[0]) when linked. */
function chainKeyOf(id) {
  if (!id) return '';
  if (state.chains?.byKey.has(id)) return id;
  const c = state.brandById.get(id);
  return c ? (c.national?.[0] || c.id) : '';
}
function filterBrand(id) {
  const key = chainKeyOf(id);
  if (!key || ![...$('brand').options].some(o => o.value === key)) return;
  $('brand').value = key;
  state.selectedArea = ''; state.selectedDistrict = '';
  state.focusAreaIds = [];
  state.panel = overviewPanel();
  state.history = [];
  update({fit: true});
  $('panel').scrollTop = 0;
}

/**
 * The lens of the overview (js/lenses.js): which one the filters show, and for national chains the share of 200+ chains
 * among every restaurant of the three areas (the whole population, unfiltered) with the chains there by logo.
 */
/** The share of 200+ chains among every framed row of the population (the “ทุกพื้นที่” beside a place's share). */
function chainBaseline() {
  if (chainBaseline.rows !== state.data.rows) { chainBaseline.rows = state.data.rows; chainBaseline.value = lensShare(state.data.rows, [], LENS_TEST.chains).baseline; }
  return chainBaseline.value;
}
function lensFinding(f, insight) {
  const lens = lensOf(f);
  if (lens !== 'chains' || !insight?.areaIds?.length) return {lens, lensStats: null, lensChains: []};
  return {lens, lensStats: lensShare(state.data.rows, insight.areaIds, LENS_TEST.chains), lensChains: chainsOf(filterAreaRows(state.scopeRows, new Set(insight.areaIds)), state.chains, 6)};
}
/** One tap on a lens chip: its preset replaces the type, price and size filters; nothing else changes. */
function openLens(id) {
  const values = lensFilters(id);
  if (!values) return;
  for (const [k, v] of Object.entries(values)) if ([...$(k).options].some(o => o.value === v)) $(k).value = v;
  state.focusAreaIds = []; state.autoFocus = true;
  state.selectedArea = ''; state.selectedDistrict = '';
  state.panel = overviewPanel(); state.history = [];
  update({fit: true});
  announce(`มุมมอง ${LENSES.find(l => l.id === id)?.label || ''}`);
}
/** “ลองกับร้านแบบคุณ”: open the filters at the type select (price follows it); “กลุ่มและเมนูทั้งหมด” at the food select. */
function openFilters(id = '') {
  const d = $('filter-details');
  if (!d) return;
  d.open = true;
  const target = id === 'food' && !$('food').closest('label').hidden ? 'food' : 'group';
  $(target)?.focus({preventScroll: false});
}
/**
 * The overview's food chips (0.9.2): rows per category in the scope without the food filter, so the chip of another
 * category is one tap away; cached per scope.
 */
function overviewFood(f) {
  if (!FOOD.groups.length || !state.segments) return null;
  if (!state.scopeFood) state.scopeFood = foodMix(f.food ? filterRows(state.data.rows, {...f, food: ''}) : state.scopeRows);
  return state.scopeFood;
}

/** A price tier, chain size or food id picked from a panel's bars: the same path as the filter select (keeps the open area). */
function filterField(field, value) {
  if (!['price', 'size', 'food'].includes(field) || ![...$(field).options].some(o => o.value === value)) return;
  $(field).value = value;
  $(field).dispatchEvent(new Event('change'));
}

function onPanelAction(event) {
  const contextControl = event.target.closest('#ctx-trend [data-context-view], #ctx-trend [data-trend-chip]');
  if (contextControl) {
    const {contextView, trendChip} = contextControl.dataset;
    if (contextView) {
      state.context.view = contextView;
      state.context.chip = '';
    } else {
      state.context.chip = trendChip;
    }
    contextControl.focus({preventScroll: true});
    renderPanel();
    return;
  }
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const {action, id, value} = target.dataset;
  switch (action) {
    case 'select-area': selectArea(id); break;
    case 'select-district': selectDistrict(id); break;
    case 'select-store': selectStore(id); break;
    case 'select-venue': selectVenue(id); break;
    case 'select-building': selectBuilding(id); break;
    case 'select-province': selectProvince(id); break;
    case 'open-chains': openChains(); break;
    case 'select-chain': selectChain(id); break;
    case 'select-company': selectCompany(id); break;
    case 'select-outlet': selectOutlet(id); break;
    case 'select-land': selectLand(id); break;
    case 'filter-brand': filterBrand(value); break;
    case 'filter-field': filterField(id, value); break;
    case 'lens': openLens(id); break;
    case 'open-filters': openFilters(id); break;
    case 'back': goBack(); break;
    case 'explore-top': exploreTop(); break;
    case 'clear-focus': clearFocus(); break;
    // An empty selection under the filters: keep the filters, leave the area/district, fit to where they match.
    case 'leave-area': resetToOverview(); announce('แสดงทุกพื้นที่ตามตัวกรอง'); break;
    case 'open-charts': openInsights(true); closeMobilePanel(); break;
    case 'open-table': $('results').hidden = false; closeMobilePanel(); $('toggle-table').focus({preventScroll: true}); break;
    case 'clear-filter': clearFilter(id); break;
    case 'crumb-country': $('province').value = ''; resetToOverview(); break;
    case 'crumb-province': { const c = provinceCodeFrom(id); if (c) $('province').value = c; resetToOverview(); break; }
    case 'crumb-area': selectDistrict(id); break;
    case 'crumb-sub': selectArea(id); break;
    case 'crumb-site': selectVenue(id); break;
    case 'crumb-expand': { const ol = target.closest('.crumbs'); ol.classList.add('is-expanded'); target.setAttribute('aria-expanded', 'true'); ol.querySelector('.crumb:not(.crumb-more)')?.focus({preventScroll: true}); break; }
    case 'toggle-3d': toggle3d(); break;
    default: break;
  }
}

/* ---------- legend ---------- */
const provinceZoom = () => Boolean(state.provinceModel) && (state.map?.getZoom?.() ?? 12) < PROVINCE_FILL_MAX_ZOOM;
function renderLegend() {
  const atProvince = provinceZoom();
  const steps = $('legend-steps');
  const panelEl = document.querySelector('.map-panel');
  // Register dots share the map: their key shows whenever they are drawn (a selection, or every outlet from city zoom).
  panelEl.classList.toggle('has-register-dots', registerDotsShown());
  if (atProvince) {
    const m = state.provinceModel;
    const noPoint = state.scopeRows.length && state.scopeRows.every(r => !hasPoint(r) && !r.province);
    $('legend-title').textContent = 'จังหวัด · ร้าน';
    steps.innerHTML = m?.classes.classes.length ? rampMarkup(m.classes, {unit: 'ร้าน'}) + (m.zeroCount ? '<span class="legend-step" title="จังหวัดที่ไม่มีร้านตามตัวกรองนี้"><i class="legend-zero" aria-hidden="true"></i>0</span>' : '')
      : `<span class="hint">${noPoint ? 'ร้านตามตัวกรองยังไม่มีพิกัดและจังหวัดในทะเบียน' : 'ไม่มีร้านในตัวกรองนี้'}</span>`;
    $('legend-areas').title = `ร้านต่อจังหวัด (ร้านในชุดข้อมูล + สาขาเครือ นับรวมกัน) · ${m?.classes.classCount || 0} ระดับเท่าช่วงจาก LUT 41 ค่าของ LDS · ทั้ง 77 จังหวัด · สีเดียวกันทั้งสองธีม`;
  } else if ($('province').value && !isCoveredProvince($('province').value)) {
    // A จังหวัด outside the covered seven has no แขวง/ตำบล frames: the key says so instead of an empty scale.
    $('legend-title').textContent = `${provinceByCode($('province').value)?.th || 'จังหวัด'} · ร้าน`;
    steps.innerHTML = '<span class="hint">1 หมุด = 1 ร้าน</span>';
    $('legend-areas').title = 'จังหวัดนอก 7 จังหวัดที่มีกรอบแขวง/ตำบล: ร้านที่มีพิกัดแสดงเป็นหมุด';
  } else {
    const m = state.areaModel;
    $('legend-title').textContent = 'แขวง/ตำบล · ร้าน/ตร.กม.';
    steps.innerHTML = (m?.classes.classes.length ? rampMarkup(m.classes, {unit: 'ร้าน/ตร.กม.'}) : '<span class="hint">ไม่มีร้านในตัวกรองนี้</span>') +
      (m?.zeroCount ? `<span class="legend-step" title="พื้นที่ที่มีร้านในชุดข้อมูล แต่ไม่พบตามตัวกรองนี้"><i class="legend-zero" style="background:${m.classes.zero.fill}" aria-hidden="true"></i>0</span>` : '') +
      (m?.noDataCount ? '<span class="legend-step" title="แหล่งข้อมูลไม่มีร้านในพื้นที่นี้"><i class="legend-nodata" aria-hidden="true"></i>ไม่มีข้อมูล</span>' : '');
    $('legend-areas').title = `ร้านต่อ ตร.กม. ของแขวง/ตำบล (ร้าน ÷ พื้นที่ตาม CityMETER) · ${m?.classes.classCount || 0} ระดับเท่าช่วงจาก LUT 41 ค่าของ LDS [ล่าง, บน) ช่วงสุดท้ายปิด · สีเดียวกันทั้งสองธีม`;
  }
  document.querySelector('.map-panel').classList.toggle('is-3d', state.view3d);
  document.querySelector('.map-panel').classList.toggle('has-venue-building', Boolean(state.blueBuildings));
  document.querySelector('.map-panel').classList.toggle('is-province-zoom', atProvince);
}

/* ---------- charts ---------- */
let chartDispose = null;
function drawChart() {
  if (!state.data) return;
  chartDispose?.(); chartDispose = null;
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-selected', String(b.dataset.view === state.view));
  $('chart').setAttribute('aria-labelledby', 'tab-' + state.view);
  const narrowed = state.selectedArea || state.selectedDistrict || state.focusIds.length;
  // The tray cites its own source: a screenshot of the charts alone still names dataset · source · date · boundary.
  $('chart-scope').textContent = `${num(state.scopeRows.length)} ร้านในตัวกรอง${narrowed ? ' · ทุกพื้นที่' : ''} · CityMETER Restaurants API ดึง ${thaiDate(state.data.meta?.retrievedOn || state.data.meta?.asOf || '')} + ทะเบียนร้านเครือ · แขวง/ตำบล 7 จังหวัด (ขอบเขต CityMETER)`;
  if ($('insight-content').hidden) return;
  chartDispose = renderInsightChart({elementId: 'chart', view: state.view, rows: state.scopeRows, index: state.index, groups: state.data.groups, theme: theme(), selectedAreaId: state.selectedArea},
    selection => { if (selection.type === 'area') selectArea(selection.id, {fromMap: true}); });
}

function openInsights(open) {
  $('insight-content').hidden = !open;
  $('insights').classList.toggle('is-collapsed', !open);
  $('toggle-insights').setAttribute('aria-expanded', String(open));
  $('toggle-insights').textContent = open ? 'ย่อกราฟ' : 'เปิดกราฟ';
  requestAnimationFrame(() => { syncBottomPanel(); drawChart(); });
}

function syncBottomPanel() {
  const tray = $('insights');
  if (!tray) return;
  document.documentElement.style.setProperty('--bottom-panel-height', `${tray.getBoundingClientRect().height}px`);
  state.pins?.layout();
  state.labels?.layout();
}

/* ---------- table ---------- */
const tableOrder = (a, b) => (b.reviews ?? -1) - (a.reviews ?? -1) || a.name.localeCompare(b.name, 'th') || a.id.localeCompare(b.id);
function renderTable() {
  if ($('results').hidden && renderTable.done) { renderTable.stale = true; return; }
  renderTable.done = true; renderTable.stale = false;
  const pageSize = 25, start = state.page * pageSize;
  const list = tableRows();
  if (state.page === 0 || !renderTable.sorted || renderTable.source !== list) { renderTable.sorted = [...list].sort(tableOrder); renderTable.source = list; }
  const rs = renderTable.sorted.slice(start, start + pageSize);
  $('result-rows').innerHTML = rs.map(r => {
    const a = areaById(r.area);
    const outlet = r.kind === 'outlet';
    const parts = entryParts(r), g = state.data.groups[r.group];
    // Brand first (owner 2026-10-29): logo · เครือ · สาขา; an outlet's type is its chain's derived type.
    const type = outlet ? `${g?.id !== 'unspecified' ? `${g?.th || ''} (ตามเครือ) · ` : ''}สาขาเครือ${r.zone ? ` · ฝั่ง ${r.zone}` : ''}${r.floor ? ` · ${floorLabel(r.floor)}` : ''}` : r.type || 'ไม่ระบุประเภท';
    return `<tr><td><button type="button" class="row-name brand-row" data-id="${esc(r.id)}">${brandLogoMarkup(r.brand, {size: 'xs'})}<span><strong>${esc(parts.primary)}</strong>${parts.secondary ? ` <span class="entry-branch">${esc(parts.secondary)}</span>` : ''}</span></button><small>${esc(type)}</small></td>
      <td>${outlet ? '<span class="hint">—</span>' : esc(PRICE_LABELS[r.price])}</td>
      <td>${Number.isFinite(r.rating) ? `★ <span class="data-number">${dec(r.rating)}</span>` : `<span class="hint">${outlet ? '—' : 'ไม่มีคะแนน'}</span>`}<small>${Number.isFinite(r.reviews) ? `${num(r.reviews)} รีวิว` : ''}</small></td>
      <td>${a ? `${esc(areaWord(a.province))}${esc(a.name)}<small>${esc(districtWord(a.province))}${esc(a.districtName)} · ${esc(provinceByCode(a.province)?.th || '')}</small>` : r.province ? `${esc(provinceByCode(r.province)?.th || r.province)}<small>${outlet ? 'จังหวัดจากทะเบียน · ไม่มีแขวง/ตำบล' : 'ไม่มีแขวง/ตำบล'}</small>` : '<span class="hint">ไม่ทราบจังหวัด</span>'}</td>
      <td>${r.brand ? esc(r.brand.name) : '<span class="hint">—</span>'}${r.brand && r.size ? `<small>${esc(SIZE_LABELS[r.size])}</small>` : ''}${r.venue ? `<small>${esc(r.venue.name)}</small>` : ''}</td>
      <td>${hasPoint(r) ? `<small class="data-number">${(r.sourceLatitude ?? r.latitude).toFixed(5)}, ${(r.sourceLongitude ?? r.longitude).toFixed(5)}</small>${r.hostPoint ? '<small>จุดของศูนย์</small>' : ''}` : '<span class="hint">ยังไม่มีพิกัด</span>'}</td></tr>`;
  }).join('') || '<tr><td colspan="6">ไม่พบร้านตามตัวกรอง</td></tr>';
  $('page-label').textContent = list.length ? `${num(start + 1)}–${num(Math.min(start + pageSize, list.length))} / ${num(list.length)}` : '0 ร้าน';
  $('prev-page').disabled = state.page === 0;
  $('next-page').disabled = start + pageSize >= list.length;
  for (const b of $('result-rows').querySelectorAll('[data-id]')) b.onclick = () => { selectStore(b.dataset.id); $('panel').scrollTop = 0; };
}

/* ---------- map ---------- */
function cameraPadding() {
  const height = $('map').clientHeight, panel = $('insights').getBoundingClientRect().height;
  const edge = Math.min(48, Math.max(12, (height - panel) / 6));
  const mapTop = $('map').getBoundingClientRect().top, toolbar = document.querySelector('.map-toolbar').getBoundingClientRect();
  const aha = $('map-aha'), legend = $('map-legend');
  const chromeTop = !aha.hidden && aha.offsetHeight ? aha.getBoundingClientRect().top : legend.offsetHeight ? legend.getBoundingClientRect().top : null;
  let bottom = chromeTop != null ? height - (chromeTop - mapTop) + 12 : panel + edge;
  if (mobilePortrait() && $('panel').classList.contains('is-open')) bottom = Math.max(bottom, Math.round($('panel').getBoundingClientRect().height) - (window.innerHeight - height - mapTop) + 8);
  return {top: Math.max(edge, toolbar.bottom - mapTop + 12), left: edge, right: edge, bottom: Math.min(height * 0.7, bottom)};
}

/** Padding for pitched fits: the legend is ignored (foreshortening already lifts the content). */
function pitchedPadding() {
  const mapTop = $('map').getBoundingClientRect().top, toolbar = document.querySelector('.map-toolbar').getBoundingClientRect();
  return {top: Math.round(toolbar.bottom - mapTop + 12), bottom: Math.round($('insights').getBoundingClientRect().height + 40), left: 24, right: 24};
}

function vertices(features) {
  const out = [];
  const walk = v => { if (typeof v[0] === 'number') out.push(v); else v.forEach(walk); };
  for (const f of features) walk(f.geometry.coordinates);
  return out;
}

/** Frame one area or district outline (plan while the mobile sheet covers the map; 3D preset when it closes). */
function fitFeature(feature, {maxZoom = 17.5, instant = false} = {}) {
  const preset = sheetOpen() ? 'plan' : cameraPreset();
  const pitched = preset !== 'plan' && !mobilePortrait();
  fitPitched(state.map, featureBounds(feature, maplibregl.LngLatBounds), {preset, padding: pitched ? pitchedPadding() : cameraPadding(), maxZoom, minZoom: 9, animate: animate() && !instant, points: vertices([feature]), shift: mobilePortrait() ? -0.08 : null});
}

function fitMap({instant = false} = {}) {
  if (!state.loaded) return;
  const area = state.selectedArea ? areaById(state.selectedArea) : null;
  if (area) { fitFeature(area.feature, {instant}); return; }
  const district = state.selectedDistrict ? districtById(state.selectedDistrict) : null;
  if (district) { fitFeature(district.feature, {maxZoom: 16, instant}); return; }
  const f = values();
  // A chain or a small search (0.7.0): every point of the scope, wherever it is, rather than the three focus areas.
  const narrowPoints = f.brand || (f.search.trim() && state.scopeRows.length < 5000) ? state.scopeRows.filter(hasPoint) : [];
  const focusFeatures = narrowPoints.length ? [] : state.focusIds.map(id => areaById(id)?.feature).filter(Boolean);
  const b = new maplibregl.LngLatBounds();
  const province = !focusFeatures.length && !narrowPoints.length && f.province ? provinceBounds(state.provincesGeo, f.province, maplibregl.LngLatBounds) : null;
  if (narrowPoints.length) {
    let w = 180, e = -180, s = 90, n = -90;
    for (const r of narrowPoints) { if (r.longitude < w) w = r.longitude; if (r.longitude > e) e = r.longitude; if (r.latitude < s) s = r.latitude; if (r.latitude > n) n = r.latitude; }
    b.extend([w, s]); b.extend([e, n]);
  } else if (focusFeatures.length) focusFeatures.forEach(f => featureBounds(f, maplibregl.LngLatBounds).toArray().forEach(p => b.extend(p)));
  else if (province) province.toArray().forEach(p => b.extend(p)); // a จังหวัด without focus areas (outside the covered seven): its own frame
  else {
    const rs = state.rows.filter(hasPoint);
    if (!rs.length) return;
    let w = 180, e = -180, s = 90, n = -90;
    for (const r of rs) { if (r.longitude < w) w = r.longitude; if (r.longitude > e) e = r.longitude; if (r.latitude < s) s = r.latitude; if (r.latitude > n) n = r.latitude; }
    b.extend([w, s]); b.extend([e, n]);
  }
  const wide = b.getNorth() - b.getSouth() > 0.3 || b.getEast() - b.getWest() > 0.3;
  const preset = wide ? 'plan' : cameraPreset();
  const pitched = preset !== 'plan' && !mobilePortrait();
  fitPitched(state.map, b, {preset, padding: pitched ? pitchedPadding() : cameraPadding(), maxZoom: 15, minZoom: 5, animate: animate() && !instant, points: focusFeatures.length ? vertices(focusFeatures) : null, shift: mobilePortrait() && !wide ? -0.12 : null});
}

/** Rows for the province frames: current filters WITHOUT the province filter, so every frame keeps its own count. */
const provinceScopeRows = () => filterRows(state.data.rows, {...values(), province: ''});
function buildProvinceModelSafe() {
  const empty = {provinces: [], classes: null, zeroCount: 0, unknown: 0};
  try { return state.provincesGeo?.features?.length ? buildProvinceModel(provinceScopeRows(), state.provincesGeo) : empty; } catch { return empty; }
}

/** The head of a chain's page (the overview under a brand filter): the chain, its rows in the scope, its derived type. */
function brandPageHead(key, province) {
  const chain = state.chains?.byKey.get(key);
  if (!chain) return '';
  const rows = state.scopeRows;
  const derived = chain.register ? state.chainGroups.get(chain.register.id) || null : null;
  // The type shown is the derived one for the register brand, else the majority group of the chain's rows here.
  let group = derived ? state.data.groups.find(g => g.id === derived.groupId) || null : null;
  if (!group && rows.length) {
    const tally = new Map();
    for (const r of rows) tally.set(r.group, (tally.get(r.group) || 0) + 1);
    const top = [...tally].sort((a, b) => b[1] - a[1])[0];
    group = top ? state.data.groups[top[0]] || null : null;
  }
  const evidence = chain.register ? chain.register.evidenceMix : null;
  return renderBrandHead({chain, rows, group, groupBy: derived, province, evidence});
}

/**
 * Labels: the selection and the focus first, then the densest other areas of the scope as
 * quiet chips (bounded: fewer on a phone, where the focus must stay readable). Each chip
 * carries the density value and a swatch of its class colour (the legend link).
 */
function areaLabelItems() {
  const m = state.areaModel;
  if (!m) return [];
  const focus = new Set(state.selectedArea ? [state.selectedArea] : state.focusIds);
  const district = state.selectedDistrict;
  const pool = m.areas.filter(a => a.count > 0 && (!district || a.district === district));
  // Eligible areas (≥ MIN_AREA_ROWS rows) first, so a tiny area's high density on a handful of rows never
  // outranks the Aha on the map; then by density.
  const eligible = a => (a.count >= MIN_AREA_ROWS ? 1 : 0);
  const byRank = (a, b) => eligible(b) - eligible(a) || (b.density ?? 0) - (a.density ?? 0);
  // Navigating (an area, venue, building or store is open): the frames on screen keep their label first,
  // so the neighbouring แขวง/ตำบล is one click away (refreshed on moveend).
  const navigating = Boolean(state.selectedArea) || ['venue', 'building', 'store'].includes(state.panel.mode);
  const near = navigating ? pool.filter(a => !focus.has(a.id) && state.labelView.has(a.id)).sort(byRank).slice(0, mobilePortrait() ? 4 : 16) : [];
  const nearIds = new Set(near.map(a => a.id));
  const others = pool.filter(a => !focus.has(a.id) && !nearIds.has(a.id)).sort(byRank);
  const quietLimit = district ? 40 : focus.size ? (mobilePortrait() ? 0 : 12) : (mobilePortrait() ? 10 : 30);
  const ordered = [...pool.filter(a => focus.has(a.id)), ...near, ...others.slice(0, quietLimit)];
  return ordered.map(a => ({id: a.id, name: a.name, value: dens(a.density || 0), state: a.state, quiet: focus.size > 0 && !focus.has(a.id) && !district,
    selected: a.id === state.selectedArea, center: navigating && state.labelView.has(a.id) ? state.labelView.get(a.id) : a.label, swatch: a.fill || '',
    title: `${areaWord(a.province)}${a.name} · ${dens(a.density || 0)} ร้าน/ตร.กม. · ${num(a.count)} ร้าน`}));
}

/**
 * Frames on screen and a visible anchor for each (after every camera move): its own label point when that
 * is on screen, else the grid point over the free part of the map that lies in the frame and is nearest its
 * label point. A neighbour whose centre is off screen still gets a label where it is visible.
 */
function refreshLabelView() {
  const map = state.map, m = state.areaModel;
  if (!map || !m || !state.index) return;
  state.locateArea ||= areaLocator(state.index);
  const el = map.getContainer(), w = el.clientWidth, h = el.clientHeight;
  const top = 56, bottom = Math.min(h * 0.45, labelBottomSpace() + 8), left = 16, right = w - 16;
  const free = q => q.x >= left && q.x <= right && q.y >= top && q.y <= h - bottom;
  const best = new Map();
  for (const a of m.areas) if (a.count && Array.isArray(a.label) && free(map.project(a.label))) best.set(a.id, {center: a.label, d: 0});
  const cols = 9, rows = 6;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const sx = left + ((i + 0.5) / cols) * (right - left), sy = top + ((j + 0.5) / rows) * (h - bottom - top);
    const ll = map.unproject([sx, sy]).toArray();
    const id = state.locateArea(ll);
    const a = id && best.get(id)?.d !== 0 ? areaById(id) : null;
    if (!a) continue;
    const lp = Array.isArray(a.label) ? map.project(a.label) : {x: sx, y: sy};
    const d = Math.hypot(lp.x - sx, lp.y - sy);
    if (!best.has(id) || d < best.get(id).d) best.set(id, {center: ll, d});
  }
  const key = [...best].map(([id, b]) => `${id}:${b.center.map(v => v.toFixed(5)).join(',')}`).sort().join('|');
  if (key === refreshLabelView.key) return;
  refreshLabelView.key = key;
  state.labelView = new Map([...best].map(([id, b]) => [id, b.center]));
  state.labels?.update(areasShown() ? areaLabelItems() : [], {visible: areasShown()});
}

/** Massing focus region of a Land host: its building outline with the venue buffer. */
function landRegionFor(features) {
  const points = features.flatMap(f => outerRings(f)).flat();
  return LOOK.around(points);
}

function updateSpatialLayers() {
  if (!state.loaded) return;
  state.lit?.update();
  const code = $('province').value, reg = registerMode(), landHost = currentLand(), outletHost = outletLand(), storeHost = storeLand();
  // One map for both data sets: the snapshot's frames, labels and context dots stay in every view (the register
  // counts another unit and never feeds them).
  const pm = state.provinceLayers?.update({rows: provinceScopeRows(), selectedCode: code, visible: true}) || null;
  state.provinceModel = pm;
  // Province labels print snapshot counts: under a register selection they would read as the chain's count.
  state.provinceLabels?.update(pm && !reg ? pm.provinces.filter(p => p.count > 0 || p.code === code).sort((a, b) => (b.code === code) - (a.code === code) || b.count - a.count)
    .map(p => ({id: p.code, name: p.name, value: num(p.count), state: p.state, quiet: Boolean(code) && p.code !== code, selected: p.code === code, center: p.label, swatch: p.fill || '', title: `${p.name} · ${num(p.count)} ร้าน`})) : [], {visible: !reg});
  const districtAreas = state.selectedDistrict ? (districtById(state.selectedDistrict)?.areas || []).map(a => a.id) : [];
  state.areaLayers?.update({model: state.areaModel, selectedId: state.selectedArea, focusIds: state.selectedDistrict ? districtAreas : state.focusIds, outlineFocus: !state.selectedDistrict, districtId: state.selectedDistrict, visible: areasShown()});
  state.labels?.update(areasShown() ? areaLabelItems() : [], {visible: areasShown()});
  if (state.map.getLayer(PIN_LAYERS.context)) state.map.setLayoutProperty(PIN_LAYERS.context, 'visibility', 'visible');
  renderLegend();
  const v = currentVenue(), b = currentBuilding();
  // Official host buildings: the venue being looked at (venue level); in the area view every hosted venue
  // named by the focused rows (clickable, like Luxury Brands); none while another venue/building, a Land host
  // or a register view is open.
  const hostIds = reg || landHost ? [] : v && state.hosted.has(v.id) ? [v.id] : b ? (b.kind === 'host' ? b.footprint.venueIds || [] : []) : (state.panel.mode === 'venue' || (state.panel.mode === 'store' && v)) ? []
    : [...new Set(detailRows().map(r => r.venue?.id).filter(id => id && state.hosted.has(id)))];
  state.buildings?.update({venueIds: hostIds, enabled: true, theme: theme()});
  // Land host building: the host being looked at (its own venue level), or the one an open outlet's point falls in.
  const pointHost = outletHost || storeHost;
  state.landBuildings?.update({venueIds: landHost ? [landHost.id] : pointHost ? [pointHost.id] : [], enabled: true, theme: theme()});
  const focusFeatures = reg ? registerFocusFeatures() : state.selectedArea ? [areaById(state.selectedArea)?.feature].filter(Boolean) : state.selectedDistrict ? [] : state.focusIds.map(id => areaById(id)?.feature).filter(Boolean);
  const hostFeatures = state.buildings?.displayedFeatures() || [];
  const landFeatures = state.landBuildings?.displayedFeatures() || [];
  // Venue / Land mode: the focus tier (and the join) follow the place's surroundings, wherever the area focus is.
  const region = state.panel.mode === 'venue' && v ? venueRegionFor(v, hostFeatures) : landHost ? landRegionFor(landFeatures) : storeHost && landFeatures.length ? landRegionFor(landFeatures) : outletRegion(landFeatures);
  const anchorFeatures = focusFeatures.length ? focusFeatures : (state.selectedDistrict && !reg ? [districtById(state.selectedDistrict)?.feature].filter(Boolean) : []);
  const storeBox = region ? null : storeRegion(), around = region || storeBox;
  const anchors = around ? [middleOf(around)]
    : anchorFeatures.length ? anchorFeatures.map(f => featureBounds(f, maplibregl.LngLatBounds).getCenter().toArray()) : [state.map.getCenter().toArray()];
  // The mall's whole site joins the building its register or the venue list already draws (that one keeps its place).
  state.campus?.update({places: campusPlaces(), hosts: [...hostFeatures, ...landFeatures].flatMap(outerRings)});
  // Host rings for the massing: venue buildings and LOD2 Land outlines/parts drop every tile building they overlap; a
  // LOD1 Land outline (one OpenStreetMap block) keeps the towers drawn inside it (keepNested).
  const massingHosts = [...hostFeatures.flatMap(outerRings),
    ...landFeatures.flatMap(f => outerRings(f).map(ring => (f.properties?.geometry_role === 'land_host_building' && !f.properties?.pieces ? {ring, keepNested: true} : ring))),
    ...(state.campus?.rings() || []).map(ring => ({ring, joined: true}))];
  // The open store's ring goes first: the massing reads a bounded number of tiles, in the order the regions come.
  state.massing?.update({regions: region ? [region] : [...(storeBox ? [storeBox] : []), ...focusFeatures.flatMap(outerRings)], hosts: [...massingHosts, ...litRings().map(ring => ({ring, joined: true}))], anchors, enabled: true, city: state.view3d, zoom: state.map.getZoom(), latitude: state.map.getCenter().lat})?.catch(e => console.warn('Massing', e));
  state.massing?.setScene(cameraPreset() === 'eye' ? 'eye' : 'default', focusTargets());
  applyJoin();
  state.xray?.update(litShapes(), {colors: hostColors()});
  state.xray?.setEnabled(state.view3d);
  paintSite();
  // Outlet pins on the same map: a selection (a chain, a search, a company, an outlet, a Land host, a province of
  // outlets) at every zoom, else every outlet of the scope from city zoom under the restaurant symbols — with the
  // chain's logo from LOGO_MIN_ZOOM either way (owner 2026-10-29: logo + brand first on the map too).
  const sel = registerSelection();
  state.registerShown = sel.show ? sel.count : 0;
  state.registerLayer?.update(sel.show ? {show: true, selection: sel.selection || {}, selectedIndex: sel.selectedIndex ?? null, minZoom: 0, logos: true}
    : {show: state.showRegister && (state.scopeOutlets || []).length > 0, selection: state.scopeAllOutlets === false ? {ids: state.scopeOutlets.map(o => o.index)} : {}, minZoom: REGISTER_MIN_ZOOM, logos: true, quiet: true});
  document.querySelector('.map-panel')?.classList.toggle('has-register-dots', registerDotsShown());
  state.pins?.layout();
}

/**
 * What js/shell/venue-campus.js looks for a mall site at: the mall of the Land register being looked at (its id is the site
 * file's), else the points of the open store, the open outlet, the stores of the open building or venue.
 */
function campusPlaces() {
  const {mode, id} = state.panel, host = currentLand() || outletLand() || storeLand();
  if (campusPlaces.key !== `${mode}|${id}`) { campusPlaces.key = `${mode}|${id}`; state.moved = false; }
  const at = (key, lon, lat, area, siteId = '') => ({id: String(siteId || key), ...(siteId ? {siteId} : {}), label: '', lon, lat, province: areaById(String(area || ''))?.province || '', rowIds: [String(key)]});
  if (host?.ds === 'shopping' && Number.isFinite(host.lon) && Number.isFinite(host.lat)) return [at(host.id, host.lon, host.lat, host.area, host.id)];
  if (mode === 'land') return [];
  if (mode === 'outlet') { const o = state.register?.byId.get(id); return o?.hasPoint ? [at(o.id, o.longitude, o.latitude, o.area)] : []; }
  const rows = mode === 'store' ? [rowById(id)] : mode === 'building' ? currentBuilding()?.rows || [] : mode === 'venue' ? state.scopeRows.filter(r => r.venue?.id === id) : [];
  return rows.filter(r => r && hasPoint(r)).slice(0, 60).map(r => at(r.id, r.longitude, r.latitude, r.area));
}
/** The site arrived after the camera did: frame it once it is whole, never after the reader has moved the map. */
function onCampus() {
  updateSpatialLayers();
  clearTimeout(onCampus.timer);
  const id = `${state.panel.mode}|${state.panel.id}`;
  if (onCampus.id !== id) { onCampus.id = id; onCampus.n = 0; }
  onCampus.timer = setTimeout(() => {
    if (!state.map || state.moved || onCampus.id !== `${state.panel.mode}|${state.panel.id}` || onCampus.n >= 3 || !state.campus?.features().length) return;
    onCampus.n++; frameVenue();
  }, 450);
}

/** Buildings drawn at venue level: the open Land host's, else the venue's official host buildings. */
/** OpenStreetMap focus buildings as x-ray features (the massing's original outlines and tile heights). */
function massingFeatures(ids) {
  const set = new Set(ids);
  return (state.massing?.buildings() || []).filter(b => set.has(b.id)).map(b => ({type: 'Feature', id: b.id,
    geometry: {type: 'Polygon', coordinates: [b.outer, ...(b.holes || [])]}, properties: {display_base_m: b.base || 0, display_height_m: Math.max(b.height || 3, (b.base || 0) + 1) + LOOK.liftM, render_as: 'extrusion'}}));
}
/** The focus building(s) as extrusion features for the x-ray, the occlusion targets and the camera frame (see buildingFocus):
 * in a mall with a checked site the whole site, with the building its register or the venue list draws. */
function focusBuildingFeatures() {
  const site = state.campus?.features() || [];
  if (!site.length) return ownBuildingFeatures();
  return [...[...(state.landBuildings?.displayedFeatures() || []), ...(state.buildings?.displayedFeatures() || [])].filter(f => f.properties?.render_as === 'extrusion'), ...site];
}
function ownBuildingFeatures() {
  const extrusion = f => f.properties?.render_as === 'extrusion';
  if (currentLand() || outletLand() || storeLand()) return (state.landBuildings?.displayedFeatures() || []).filter(extrusion);
  const b = currentBuilding();
  if (b) return b.kind === 'host' ? (state.buildings?.displayedFeatures() || []).filter(extrusion) : massingFeatures(b.kind === 'osm' ? [b.footprint.ref] : []);
  const v = currentVenue();
  if (v && state.hosted.has(v.id)) return (state.buildings?.displayedFeatures() || []).filter(extrusion);
  if (v && state.panel.mode === 'venue') return massingFeatures(highlightIds());
  return massingFeatures(pointBuildingIds());
}

/** Host building rings (+ display height) of the venue being looked at — occlusion and framing targets. */
function focusTargets() {
  if (!buildingFocus()) return [];
  return focusBuildingFeatures().flatMap(f => outerRings(f).map(ring => ({ring, height: Number(f.properties?.display_height_m) || 3})));
}

/** A venue named by a row in the current scope (a host building can carry several venue ids). */
const scopedVenue = ids => {
  if (scopedVenue.scope !== state.scopeRows) { scopedVenue.scope = state.scopeRows; scopedVenue.ids = new Set(state.scopeRows.map(r => r.venue?.id).filter(Boolean)); }
  return ids.find(id => scopedVenue.ids.has(id)) || '';
};

/** What a building under the pointer would open (null: nothing → the click falls through). */
function buildingTarget(point) {
  const b = state.massing?.hitTest(point);
  return b && state.join ? resolveBuilding(`osm:${b.id}`, state.join, state.join.keyVenues) : null;
}

/**
 * One click handler, in priority order: venue solid → host building → focus pin → focus building →
 * province (country zoom) → area. A click on another แขวง/ตำบล moves there at any zoom; a click
 * inside the selected one changes nothing (pan and tilt freely).
 */
/** The places whose buildings are coloured: those that pass the filters, while none is open. The grey buildings leave them out. */
const litPlaces = v => (focusTargets().length ? [] : (state.selectedArea ? state.rows : state.scopeRestaurants || state.scopeRows).filter(r => r.longitude >= v.west && r.longitude <= v.east && r.latitude >= v.south && r.latitude <= v.north && hasPoint(r) && r.kind !== 'outlet').map(r => ({id: r.id, lon: r.longitude, lat: r.latitude, province: r.province, points: r.site?.points})));
const litRings = () => state.lit?.rings() || [];
function onMapClick(e) {
  const point = e.point;
  if (state.xray?.hitTest([point.x, point.y])) {
    // The focus building's solid: the points drawn on it (snapshot pins, register dots) stay clickable; the Land
    // building of an open store/outlet opens its host; an open Land host, building or venue changes nothing.
    const r = state.pins?.hitTest(point);
    if (r) { selectStore(r.id, {fly: false, showPopup: true, fromPin: true}); return; }
    const o = state.registerLayer?.hitTest(point);
    if (o) { if (state.panel.mode !== 'outlet' || state.panel.id !== o.id) selectOutlet(o.id, {fromMap: true}); return; }
    const g = state.registerLayer?.hostAt(point);
    if (g) { selectHostGroup(g); return; }
    if (currentLand() || currentBuilding()) return;
    const lh = outletLand() || storeLand();
    if (lh) { selectLand(lh.id, {fromMap: true}); return; }
    const v = currentVenue(); if (v && state.panel.mode !== 'venue') selectVenue(v.id); return;
  }
  const hosted = scopedVenue(state.buildings?.hitTest(point) || []);
  if (hosted) { if (state.panel.mode !== 'venue' || state.panel.id !== hosted) selectVenue(hosted); return; }
  const r = state.pins?.hitTest(point);
  if (r) { selectStore(r.id, {fly: false, showPopup: true, fromPin: true}); return; }
  if (state.lit?.at(point)) return;                       // a coloured building opens its own place
  const o = state.registerLayer?.hitTest(point);
  if (o) { if (state.panel.mode !== 'outlet' || state.panel.id !== o.id) selectOutlet(o.id, {fromMap: true}); return; }
  const g = state.registerLayer?.hostAt(point);
  if (g) { selectHostGroup(g); return; }
  const landIds = state.landBuildings?.hitTest(point) || [];
  if (landIds.length) { const h = mainLandHost(state.land.hostById.get(landIds[0])?.fp); if (h && (state.panel.mode !== 'land' || state.panel.id !== h.id)) selectLand(h.id, {fromMap: true}); return; }
  const hit = buildingTarget(point);
  if (hit?.kind === 'venue') { if (state.panel.mode !== 'venue' || state.panel.id !== hit.id) selectVenue(hit.id); return; }
  if (hit?.kind === 'store') { if (state.panel.mode !== 'store' || state.panel.id !== hit.id) selectStore(hit.id, {fly: false, showPopup: true, fromPin: true}); return; }
  if (hit?.kind === 'building') { if (state.panel.mode !== 'building' || state.panel.id !== hit.key) selectBuilding(hit.key); return; }
  if (provinceZoom()) {
    const p = state.map.queryRenderedFeatures(point, {layers: ['province-fill'].filter(id => state.map.getLayer(id))})[0];
    if (p) { selectProvince(String(p.id ?? p.properties?.id)); return; }
  }
  if (!areasShown()) return;
  const id = state.areaLayers?.hitTest(point) || '';
  if (id && id !== state.selectedArea) selectArea(id, {fromMap: true});
}

/** Pointer feedback (one query per frame): pointer over anything clickable, outline on another area. */
function onMapMove(e) {
  onMapMove.point = e.point;
  if (onMapMove.frame) return;
  onMapMove.frame = requestAnimationFrame(() => {
    onMapMove.frame = 0;
    const map = state.map, p = onMapMove.point;
    if (!map || !state.loaded || !p) return;
    let over = Boolean(state.xray?.hitTest([p.x, p.y])) || Boolean(scopedVenue(state.buildings?.hitTest(p) || [])) || Boolean(state.pins?.hitTest(p)) ||
      Boolean(state.registerLayer?.hitTest(p)) || Boolean(state.registerLayer?.hostAt(p)) || Boolean((state.landBuildings?.hitTest(p) || []).length) || Boolean(buildingTarget(p));
    let area = '';
    if (!over && areasShown() && !provinceZoom() && map.getZoom() >= AREA_MIN_ZOOM) {
      area = state.areaLayers?.hitTest(p) || '';
      if (area === state.selectedArea) area = '';
    }
    state.areaLayers?.hover(area);
    over = over || Boolean(area);
    map.getCanvas().style.cursor = over ? 'pointer' : '';
  });
}

function installSpatialLayers() {
  const map = state.map;
  state.loaded = true;
  state.parts.follow(state.map);
  state.shaper = LOOK.shaper(map); state.shapedAt = null;
  // MapLibre 5.6.2 throws in its tile cover when the pitched building camera zooms out through 13–14 (js/shell/maplibre-guard.js).
  guardRetainedTiles(map, maplibregl.getVersion?.());
  const palette = basemapPalette(theme());
  state.provinceLayers = state.provincesGeo?.features?.length ? installProvinceLayers(map, state.provincesGeo) : null;
  state.areaLayers = installAreaLayers(map, state.areasGeo, state.districtsGeo);
  // Draw order is depth order in MapLibre's 3D pass: the host (data) layer is installed first and the
  // massing tiers are inserted BEFORE it, so a translucent context building can never cut the venue away.
  state.buildings = installVenueBuildings(map, state.buildingGeo, {venueIds: [], enabled: true, theme: theme(), beforeId: MASSING_BEFORE});
  // The dashes on the ground round a building that is only the nearest one, under every building (js/lone-building.js).
  // While nothing is open, the places of a close view stand in their buildings (js/shell/lit-places.js); the grey ones leave them out.
  try { state.lit = installLitPlaces(map, {places: litPlaces, fetchJSON, scene: LOOK, beforeId: MASSING_BEFORE, onChange: () => updateSpatialLayers(), onSelect: ({id}) => selectStore(id, {fly: false, showPopup: true, fromPin: true})}); }
  catch (e) { state.lit = null; console.warn('Place buildings unavailable', e); }
  lone.install(map, {beforeId: map.getLayer(HOST_LAYERS.extrusion) ? HOST_LAYERS.extrusion : MASSING_BEFORE});
  state.massing = installMassing(map, {
    beforeId: map.getLayer(HOST_LAYERS.extrusion) ? HOST_LAYERS.extrusion : MASSING_BEFORE,
    // Venue buildings from the join use the host colour (LDS map.activeLayer), read from the theme.
    colors: {quiet: palette.massingQuiet, focus: palette.massingFocus, ground: palette.ground, venue: getComputedStyle(document.documentElement).getPropertyValue('--map-active-layer').trim() || undefined},
    tileUrl: t => (state.tileTemplate ? state.tileTemplate.replace('{z}', t.z).replace('{x}', t.x).replace('{y}', t.y) : ''),
    onResult: result => { state.massingResult = result; $('map-status').dataset.massing = `${result.features || 0}`; lone.read(result, state.map?.getCenter().toArray()); applyJoin(); },
  });
  // The whole campus of the mall being looked at, or of the mall the open store or outlet stands in: every building of its
  // checked site (js/shell/venue-campus.js).
  state.campus = installSiteCampus(map, {fetchJSON, beforeId: MASSING_BEFORE, colors: hostColors, onChange: () => onCampus(), onError: e => console.warn('Venue sites unavailable', e?.message || e)});
  try { state.xray = installVenueXray(map, {beforeId: MASSING_BEFORE}); }
  catch (e) { state.xray = null; console.warn('Venue x-ray unavailable', e); }
  state.pins = installRestaurantPins(map, $('map'), {
    reservedBottom: bottomSpace,
    onSelect: r => selectStore(r.id, {fly: false, showPopup: true, fromPin: true}),
    onLayout: stats => {
      const logos = stats.htmlPins ? ` · โลโก้ ${num(stats.visibleLogos)}/${num(stats.logoLimit)}` : '';
      // One population on screen: the focus restaurants and the scoped outlets in view (the register layer's pins),
      // and the context dots; a register view names its selection (national) and the restaurants as context.
      const outletsInView = registerMode() ? 0 : outletsInViewCount();
      const pinsHidden = outletPinsHidden();
      // Rows the filters keep but no map can draw (no coordinate in the register) are named whenever a filter is on.
      const f = values();
      const noPoint = activeFilterCount(f) ? state.scopeRows.reduce((n, r) => n + (hasPoint(r) ? 0 : 1), 0) : 0;
      $('map-status').textContent = registerMode()
        ? `หมุดที่เลือก ${num(state.registerShown)} ทั้งประเทศ · ร้านอื่นเป็นจุดบริบท ${num(stats.contextRows)}`
        : `${num(stats.focusInView + outletsInView)} ร้านในจอ${logos} · บริบท ${num(stats.contextRows)}${pinsHidden ? ' · หมุดสาขาเครือจากซูมเมือง' : ''}${noPoint ? ` · ยังไม่มีพิกัด ${num(noPoint)}` : ''}`;
    },
  });
  installExtraLayers();
  updatePins();
  updateSpatialLayers();
  if (!state.initialCameraDone) {
    state.initialCameraDone = true;
    if (state.panel.mode === 'store') { const r = rowById(state.panel.id); if (hasPoint(r)) frameVenue({instant: true}); }
    else if (state.panel.mode === 'venue') frameVenue({instant: true});
    else if (registerMode() || state.panel.mode === 'land') frameExtras({instant: true});
    else fitMap({instant: true});
    state.lastPreset = cameraPreset();
  }
}

/**
 * Register dots and Land host buildings, once both the style and the extra data are in (either may come first;
 * a theme switch re-installs them with the rest). Land buildings sit between the massing tiers and the host
 * extrusion, so the context massing can never cut them away (draw order = depth order).
 */
function installExtraLayers() {
  const map = state.map;
  if (!map || !state.loaded) return false;
  let added = false;
  if (state.land && !state.landBuildings) {
    try {
      state.landBuildings = installVenueBuildings(map, state.landGeo, {ids: LAND_LAYERS, outlineRole: 'land_host_building', venueIds: [], enabled: true, theme: theme(),
        beforeId: map.getLayer(HOST_LAYERS.extrusion) ? HOST_LAYERS.extrusion : MASSING_BEFORE});
      added = true;
    } catch (e) { state.landBuildings = null; console.warn('Land buildings', e); }
  }
  if (state.register && !state.registerLayer) {
    try {
      state.registerLayer = installRegisterLayer(map, state.register, {beforeId: PIN_LAYERS.focus, onSelect: o => selectOutlet(o.id, {fromMap: true}), onSelectGroup: selectHostGroup});
      added = true;
    } catch (e) { state.registerLayer = null; console.warn('Register layer', e); }
  }
  return added;
}

/**
 * The attribution (OpenStreetMap / OpenMapTiles / CityMETER) must stay readable: its live height —
 * expanded on load, compact after the first drag — becomes --attrib-height, which keeps the phone
 * legend and Aha card above it.
 */
function foldAttribution(map) {
  const el = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
  if (!el || !el.classList.contains('maplibregl-compact')) return;
  el.classList.remove('maplibregl-compact-show');
  el.querySelector('.maplibregl-ctrl-attrib-button')?.setAttribute('aria-pressed', 'false');
}
function trackAttribution(map) {
  const panel = map.getContainer().closest('.map-panel');
  const el = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
  if (!panel || !el) return null;
  const set = () => panel.style.setProperty('--attrib-height', `${Math.ceil(el.getBoundingClientRect().height) + 10}px`);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(set) : null;
  observer?.observe(el);
  set();
  // The phone Aha strip sits above the map key, whose height varies (province classes wrap; the outlet-pin row
  // comes and goes): the key's live height is --legend-height, never a fixed offset (0.6.1).
  const legend = $('map-legend');
  if (legend) {
    const setLegend = () => panel.style.setProperty('--legend-height', `${Math.ceil(legend.getBoundingClientRect().height)}px`);
    const lo = typeof ResizeObserver === 'function' ? new ResizeObserver(setLegend) : null;
    lo?.observe(legend);
    setLegend();
  }
  return observer;
}

function initMap() {
  if (!window.maplibregl) throw new Error('Map library is unavailable');
  try {
    state.mapTheme = theme();
    state.map = new maplibregl.Map({container: 'map', pixelRatio: budgetPixelRatio(mapBudget()), maxTileCacheZoomLevels: mapBudget().cacheZoomLevels, center: BANGKOK.center, zoom: BANGKOK.zoom, pitch: 0, maxPitch: 85, attributionControl: {compact: true}, style: buildMapStyle(state.mapTheme)});
    state.map.addControl(new maplibregl.NavigationControl({showCompass: true, visualizePitch: true}), 'top-right');
    state.attribObserver = trackAttribution(state.map);
    state.labels = installAreaLabels(state.map, $('map'), {className: 'neighborhood-label', hostId: 'area-labels', hostLabel: 'แขวง/ตำบลบนแผนที่', minZoom: 11.5, verb: 'กดเพื่อสำรวจพื้นที่', onSelect: id => selectArea(id, {fromMap: true}), reservedBottom: labelBottomSpace, maxLabels: 40});
    state.provinceLabels = installAreaLabels(state.map, $('map'), {className: 'province-label', hostId: 'province-labels', hostLabel: 'จังหวัดบนแผนที่', minZoom: 0, maxZoom: PROVINCE_LABEL_MAX_ZOOM, verb: 'กดเพื่อดูจังหวัด', detailZoomClass: false, onSelect: code => selectProvince(code), reservedBottom: labelBottomSpace});
    state.map.on('zoomend', () => { if (state.loaded) renderLegend(); });
    // Coalesced: a camera fit jumps the map many times in one task; the labels follow the last position.
    state.map.on('moveend', () => {
      clearTimeout(refreshLabelView.timer);
      refreshLabelView.timer = setTimeout(() => {
        if (!state.loaded) return;
        refreshLabelView();
        // Register views: the massing follows the แขวง/ตำบล under the centre once zoomed in (coalesced, after the move).
        if (registerMode() && registerFocusKey() !== (state.registerFocus || '')) updateSpatialLayers();
      }, 60);
    });
    state.map.on('mouseout', () => { state.areaLayers?.hover(''); });
    state.map.on('style.load', installSpatialLayers);
    state.map.on('movestart', e => { if (e.originalEvent) state.moved = true; });
    // Phones: the attribution starts folded behind its (i) button (MapLibre unfolds it until the first move);
    // the credits stay one tap away and the map keeps its space (owner 2026-10-28 20:06).
    state.map.once('load', () => { if (mobilePortrait()) foldAttribution(state.map); });
    state.map.on('click', onMapClick);
    state.map.on('mousemove', onMapMove);
    state.map.on('error', e => console.warn('Map resource', e.error?.message || e));
    // A lost WebGL context (a phone under memory pressure): say so and reload once, lean (js/shell/maplibre-guard.js).
    reloadOnContextLoss(state.map);
    fetch(TILEJSON_URL).then(r => r.json()).then(j => { state.tileTemplate = j.tiles?.[0] || ''; if (state.loaded) updateSpatialLayers(); }).catch(e => { partial('basemap'); console.warn('TileJSON', e); });
  } catch (e) {
    state.loaded = false; state.initialCameraDone = false;
    for (const cleanup of [() => state.attribObserver?.disconnect(), () => state.labels?.dispose(), () => state.provinceLabels?.dispose(), disposeSpatial, () => state.map?.remove()]) { try { cleanup(); } catch (err) { console.warn('Map cleanup', err); } }
    state.map = null; state.labels = null; state.provinceLabels = null; state.provinceModel = null;
    throw e;
  }
}

async function startMap() {
  const el = $('map-failure');
  // The places in view are framed on their exact points: they come while the map's own code does.
  const near = lookInto();
  try { await loadMapLibrary(); await forParts(near); el.hidden = true; initMap(); }
  catch (e) {
    el.hidden = false;
    el.innerHTML = `<p>โหลดแผนที่ไม่สำเร็จ ข้อมูล ตาราง และกราฟยังใช้งานได้</p><p class="hint">${esc(mapTrouble(e))}</p><button type="button" class="btn">ลองโหลดแผนที่ใหม่</button>`;
    el.querySelector('button').onclick = event => { event.target.disabled = true; startMap(); };
    console.warn(e);
  }
}

function toggle3d() {
  state.view3d = !state.view3d;
  $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
  syncEyeToggle();
  renderLegend();
  renderPanel();
  updateSpatialLayers();
  if (state.map) { applyPreset(state.map, cameraPreset(), {animate: animate()}); state.lastPreset = cameraPreset(); }
  saveURL();
}

function toggleTwoPoint() {
  state.twoPoint = !state.twoPoint;
  syncEyeToggle();
  if (state.map && state.view3d) { if (state.panel.mode === 'venue' || eyeOpen()) frameVenue(); else applyPreset(state.map, cameraPreset(), {animate: animate()}); state.lastPreset = cameraPreset(); }
  updateSpatialLayers();
  saveURL();
}
/** มุมสถาปนิก is the camera of an open venue, building, store or outlet: pressed by default there, unavailable elsewhere and in 2D. */
function syncEyeToggle() {
  const b = $('toggle-eye');
  b.setAttribute('aria-pressed', String(state.twoPoint));
  b.disabled = !state.view3d || !eyeOpen();
}

/* ---------- mobile sheet ---------- */
function openMobilePanel({expanded = false} = {}) {
  if (!mobilePortrait()) return;
  $('panel').classList.add('is-open');
  $('mobile-panel').setAttribute('aria-expanded', 'true');
  $('map-aha').hidden = true;
  setSheetExpanded(expanded);
}
/** The phone sheet has two heights: half (the map stays in view) and expanded (reading a long panel). The map
 * panel learns the state so the legend (the outlet-pin key) sits above a half sheet and hides under an expanded one. */
function setSheetExpanded(expanded) {
  const b = $('expand-mobile-panel'), panel = $('panel');
  panel.classList.toggle('is-expanded', Boolean(expanded));
  if (b) { b.setAttribute('aria-expanded', String(Boolean(expanded))); b.textContent = expanded ? 'ย่อ' : 'ขยาย'; }
  syncSheetState();
}
function syncSheetState() {
  const mp = document.querySelector('.map-panel'), panel = $('panel');
  if (!mp) return;
  const open = mobilePortrait() && panel.classList.contains('is-open');
  mp.classList.toggle('has-sheet', open);
  mp.classList.toggle('has-sheet-expanded', open && panel.classList.contains('is-expanded'));
  clearTimeout(syncSheetState.measureTimer);
  if (open) { measureSheet(); syncSheetState.measureTimer = setTimeout(measureSheet, 260); }
  else mp.style.removeProperty('--sheet-height');
}
/** The sheet's resting edge, written to --sheet-height so the key sits just above it. Measured on open/expand, after
 * the slide (transitionend), whenever the sheet's size changes (ResizeObserver) and on resize; a sheet still
 * off-screen measures 0 and is skipped, so the key falls back to the 50dvh edge instead of under the sheet. A timer
 * alone raced the first paint of a deep link on a slow phone (found live on 0.4.1 in the built-in browser). */
function measureSheet() {
  const mp = document.querySelector('.map-panel'), panel = $('panel');
  if (!mp || !mp.classList.contains('has-sheet')) return;
  const h = Math.round(window.innerHeight - panel.getBoundingClientRect().top);
  if (h > 0) mp.style.setProperty('--sheet-height', `${h}px`);
}
function closeMobilePanel() {
  const wasOpen = $('panel').classList.contains('is-open');
  $('panel').classList.remove('is-open');
  setSheetExpanded(false);
  $('mobile-panel').setAttribute('aria-expanded', 'false');
  if (mobilePortrait()) {
    $('mobile-panel').focus({preventScroll: true});
    if (state.panel.mode === 'overview') renderPanel();
    else if (wasOpen && state.loaded && state.panel.mode === 'area') { const a = areaById(state.panel.id); if (a) fitFeature(a.feature); }
    else if (wasOpen && state.loaded && state.panel.mode === 'district') { const d = districtById(state.panel.id); if (d) fitFeature(d.feature, {maxZoom: 16}); }
    else if (wasOpen && state.loaded && (registerMode() || state.panel.mode === 'land')) frameExtras();
    else if (wasOpen && state.loaded && (state.panel.mode === 'venue' || eyeOpen())) frameVenue();
    updateSpatialLayers();
  }
}

/* ---------- data loading ---------- */
function validFeatureCollection(value) {
  if (value?.type !== 'FeatureCollection' || !Array.isArray(value.features)) return false;
  const position = p => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;
  const ring = r => Array.isArray(r) && r.length >= 4 && r.every(position);
  const polygon = p => Array.isArray(p) && p.length > 0 && p.every(ring);
  return value.features.every(f => {
    const g = f?.geometry, id = f?.id ?? f?.properties?.id;
    return f?.type === 'Feature' && (typeof id === 'string' || typeof id === 'number') && (g?.type === 'Polygon' ? polygon(g.coordinates) : g?.type === 'MultiPolygon' && g.coordinates.every(polygon));
  });
}

// citymeter-shell 0.7.1 (2026-12-13): right after a release a large file can take tens of seconds to arrive, so each
// data file may take at least 90 s before the page gives up on it; the launch card then reloads the page once.
const DATA_WAIT_MS = 90000;
async function fetchJSON(resource, {timeout = 20000} = {}) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), Math.max(timeout, DATA_WAIT_MS));
  try {
    const r = await fetch(resource, {signal: controller.signal, cache: 'no-cache'});
    if (!r.ok) { const e = new Error('โหลดข้อมูลไม่สำเร็จ'); e.status = r.status; throw e; }
    return await r.json();
  } catch (e) { e.resource = resource; e.phase = 'data'; throw e; }
  finally { clearTimeout(timer); }
}

function options(id, items) {
  const s = $(id);
  for (const [value, label] of items) { const o = document.createElement('option'); o.value = value; o.textContent = label; s.append(o); }
}
/**
 * The food select (0.9.2): one optgroup per category — the category itself (“ทุกกลุ่ม”), each group, and the group's
 * sub-groups indented under it — with the population's counts; ids with no row and the “ไม่ระบุชนิด” fallbacks (their
 * group covers them) are left out.
 */
function foodOptions(rows) {
  const mix = foodMix(rows), s = $('food');
  const add = (parent, value, label) => { const o = document.createElement('option'); o.value = value; o.textContent = label; parent.append(o); };
  for (const c of FOOD.categories) {
    if (!mix.cats.get(c.id)) continue;
    const og = document.createElement('optgroup'); og.label = c.label;
    add(og, c.id, `${c.label} · ทุกกลุ่ม (${num(mix.cats.get(c.id))})`);
    for (const g of FOOD.groups.filter(x => x.category === c.id && mix.groups.get(x.id))) {
      add(og, g.id, `\u2003${g.label} (${num(mix.groups.get(g.id))})`);
      for (const x of FOOD.subgroups.filter(y => y.group === g.id && !y.fallback && mix.subs.get(y.id))) add(og, x.id, `\u2003\u2003${x.label} (${num(mix.subs.get(x.id))})`);
    }
    s.append(og);
  }
  return mix.classified;
}

/** Parameters the app reads; a URL with none of them is bare and opens the default lens (cache-busters do not count). */
const KNOWN_PARAMS = ['search', 'group', 'food', 'price', 'size', 'province', 'brand', 'chain', 'district', 'area', 'areas', 'view', 'rdots', 'store', 'place', 'land',
  'outlet', 'company', 'chains', 'rq', 'view3d', 'cam', 'lens'];

function restoreFromURL() {
  const p = nav.read();
  // The overview opens on a lens (at the owner's request of 2026-11-03): a bare URL takes the default, ?lens= names one.
  const lensParam = p.get('lens') || (!zoneOpen() && ![...p.keys()].some(k => KNOWN_PARAMS.includes(k)) ? DEFAULT_LENS : '');
  const preset = lensFilters(lensParam);
  if (preset) for (const [k, v] of Object.entries(preset)) if (!p.has(k) && [...$(k).options].some(o => o.value === v)) $(k).value = v;
  for (const f of FIELDS) if (p.has(f)) {
    let v = f === 'province' ? provinceCodeFrom(p.get(f)) : f === 'brand' ? chainKeyOf(p.get(f)) : p.get(f);
    // A price link of 0.1–0.7 names an API bucket: it opens the tiers that bucket covered (100–300 → 101–200 + 201–300).
    if (f === 'price' && LEGACY_PRICE[v]) { v = LEGACY_PRICE[v]; if (LEGACY_PRICE_LABELS[v] && ![...$('price').options].some(o => o.value === v)) options('price', [[v, LEGACY_PRICE_LABELS[v]]]); }
    if (f === 'search' || [...($(f).options || [])].some(o => o.value === v)) $(f).value = v;
  }
  // A chain link of 0.3–0.6 (?chain=<register brand id>) is the brand filter now.
  if (p.get('chain') && !p.has('brand')) { const v = chainKeyOf(p.get('chain')); if ([...$('brand').options].some(o => o.value === v)) $('brand').value = v; }
  if (['density', 'mix', 'price'].includes(p.get('view'))) state.view = p.get('view');
  state.showRegister = p.get('rdots') !== '0';
  $('toggle-register')?.setAttribute('aria-pressed', String(state.showRegister));
  if (p.get('district') && districtById(p.get('district'))) state.selectedDistrict = p.get('district');
  if (p.get('area') && areaById(p.get('area'))) { state.selectedArea = p.get('area'); state.selectedDistrict = ''; }
  const areas = p.get('areas') || '';
  if (areas === 'all') { state.autoFocus = false; state.focusAreaIds = []; }
  else state.focusAreaIds = [...new Set(areas.split(','))].filter(id => areaById(id)).slice(0, 3);
  state.view3d = p.get('view3d') !== '0';
  state.twoPoint = p.get('cam') !== 'model';
  if (state.selectedArea) state.panel = {mode: 'area', id: state.selectedArea};
  else if (state.selectedDistrict) state.panel = {mode: 'district', id: state.selectedDistrict};
  if (p.get('store') && rowById(p.get('store'))) state.panel = {mode: 'store', id: p.get('store')};
  else if (p.get('place') && state.venueById.has(p.get('place'))) state.panel = {mode: 'venue', id: p.get('place')};
  else if (p.get('land') && state.land?.hostById.has(p.get('land'))) state.panel = {mode: 'land', id: p.get('land')};
  else if (p.get('outlet') && state.register?.byId.has(p.get('outlet'))) state.panel = {mode: 'outlet', id: p.get('outlet')};
  else if (p.get('company') && state.register?.companyById.has(p.get('company'))) state.panel = {mode: 'company', id: p.get('company')};
  else if (p.has('chains') && state.register) { state.panel = {mode: 'chains', id: ''}; if (p.get('rq') && !$('search').value) $('search').value = p.get('rq').slice(0, 80); }
}

/** URL parameters that open a Land view (its data is awaited before the first render). */
const EXTRA_PARAMS = ['land'];

/**
 * Street View that looks at the place (at the owner's request of 2026-11-03): when a link that aims is
 * used, stand on the street the place's name or address mentions (`transportation_name`) when it is about as near as the
 * nearest street, else on the nearest street of the map's own road data (`transportation`, the tiles on screen), and
 * turn toward the point. Placed at use time because the panel renders before the camera has flown in and the tiles
 * around the point have loaded. No street within reach → the link keeps Google's default view at the point.
 */
function aimStreetView(a) {
  const target = {lat: Number(a.dataset.aimLat), lng: Number(a.dataset.aimLng)};
  if (!Number.isFinite(target.lat) || !Number.isFinite(target.lng)) return;
  const query = layer => { try { return state.map?.querySourceFeatures(SOURCE_ID, {sourceLayer: layer}) || []; } catch { return []; } };
  const named = a.dataset.aimHint ? namedStreetLines(query('transportation_name'), target, a.dataset.aimHint) : [];
  const camera = aimCamera(target, streetLines(query('transportation'), target), named);
  a.href = streetView(target.lat, target.lng, camera);
  a.dataset.aimed = camera ? `${Math.round(camera.heading)}° · ${Math.round(camera.distance)} ม. · ${camera.by}` : 'default';
}

/** Browser back / forward (citymeter-shell): show the level the restored address names. */
function restoreFromHistory() {
  for (const f of FIELDS) $(f).value = '';
  Object.assign(state, {view: 'density', selectedArea: '', selectedDistrict: '', focusAreaIds: [], autoFocus: true, panel: overviewPanel(), history: [], buildingSel: null});
  restoreFromURL();
  if (waitFor(openRows(), restoreFromHistory)) return;
  $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
  syncEyeToggle();
  const open = Boolean(openPoint()) || state.panel.mode === 'venue';
  update({fit: !open});
  // A store, an outlet or a venue the address names is framed as when it is opened.
  if (open && state.loaded) { state.framed = null; frameVenue(); state.lastPreset = cameraPreset(); }
}

function wireEvents() {
  // Before the browser follows a Street View link (mouse, touch, keyboard or a middle click), place its camera.
  for (const type of ['pointerdown', 'focusin', 'click', 'auxclick']) {
    document.addEventListener(type, e => { const a = e.target?.closest?.('a.outbound-link[data-aim-lat]'); if (a) aimStreetView(a); }, true);
  }
  let timer;
  for (const f of FIELDS) $(f).addEventListener(f === 'search' ? 'input' : 'change', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.focusAreaIds = [];
      state.history = [];
      if (f === 'province') { state.selectedArea = ''; state.selectedDistrict = ''; }
      state.panel = state.selectedArea ? {mode: 'area', id: state.selectedArea} : state.selectedDistrict ? {mode: 'district', id: state.selectedDistrict} : overviewPanel();
      update({fit: true});
    }, f === 'search' ? 450 : 0);
  });
  $('filters').addEventListener('reset', () => setTimeout(() => resetToOverview(), 0));
  $('panel-view').addEventListener('click', onPanelAction);
  $('filter-chips').addEventListener('click', onPanelAction);
  $('map-aha').addEventListener('click', onPanelAction);
  $('crumbs').addEventListener('click', onPanelAction);

  const tabs = [...document.querySelectorAll('[data-view]')];
  tabs.forEach((b, i) => {
    b.onclick = () => { state.view = b.dataset.view; drawChart(); saveURL(); };
    b.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[j].focus(); tabs[j].click();
    });
  });

  $('fit-map').onclick = () => {
    if (!state.map) return;
    if (registerMode() || state.panel.mode === 'land') { frameExtras(); return; }
    if (state.selectedArea || state.selectedDistrict || state.rows.length) fitMap();
  };
  $('bangkok-map').onclick = () => { if (state.map) applyPreset(state.map, state.view3d ? 'city' : 'plan', {center: BANGKOK.center, zoom: BANGKOK.zoom, animate: animate()}); };
  $('toggle-3d').onclick = toggle3d;
  $('toggle-eye').onclick = toggleTwoPoint;
  $('toggle-neighborhoods').onclick = () => { state.showAreas = !state.showAreas; $('toggle-neighborhoods').setAttribute('aria-pressed', String(state.showAreas)); updateSpatialLayers(); };
  // Every register outlet on the snapshot's map (from city zoom); a register or Land view still draws its own selection.
  $('toggle-register').onclick = () => {
    state.showRegister = !state.showRegister;
    $('toggle-register').setAttribute('aria-pressed', String(state.showRegister));
    announce(state.showRegister ? 'แสดงหมุดสาขาเครือทุกสาขาจากซูมระดับเมือง' : 'ซ่อนหมุดสาขาเครือ (ยกเว้นเครือ อาคาร หรือคำค้นที่เปิดอยู่)');
    updateSpatialLayers(); saveURL();
  };
  $('mobile-panel').onclick = () => { $('panel').classList.contains('is-open') ? closeMobilePanel() : openMobilePanel(); };
  $('close-mobile-panel').onclick = closeMobilePanel;
  $('expand-mobile-panel').onclick = () => setSheetExpanded(!$('panel').classList.contains('is-expanded'));
  document.querySelector('.skip').onclick = () => { openMobilePanel(); $('dataset-title').focus(); };
  $('toggle-insights').onclick = () => openInsights($('insight-content').hidden);
  if (typeof ResizeObserver === 'function') new ResizeObserver(syncBottomPanel).observe($('insights')); else window.addEventListener('resize', syncBottomPanel);
  $('open-table').onclick = () => { $('results').hidden = false; if (renderTable.stale) renderTable(); closeMobilePanel(); $('toggle-table').focus(); };
  $('toggle-table').onclick = () => { $('results').hidden = true; $('open-table').focus(); };
  $('prev-page').onclick = () => { state.page--; renderTable(); };
  $('next-page').onclick = () => { state.page++; renderTable(); };
  $('theme').onchange = applyTheme;
  const colorMedia = matchMedia('(prefers-color-scheme: dark)');
  const onColorChange = () => { if ($('theme').value === 'auto') applyTheme(); };
  if (colorMedia.addEventListener) colorMedia.addEventListener('change', onColorChange); else colorMedia.addListener(onColorChange);
  matchMedia('(max-width: 760px) and (orientation: portrait)').addEventListener?.('change', () => { if (!mobilePortrait()) $('panel').classList.remove('is-open'); syncSheetState(); renderPanel(); });
  window.addEventListener('resize', () => { clearTimeout(syncSheetState.timer); syncSheetState.timer = setTimeout(syncSheetState, 120); });
  // The key follows the sheet's real edge: after its slide, and whenever its height changes (expand, collapse, a re-render).
  $('panel').addEventListener('transitionend', e => { if (e.target === $('panel')) measureSheet(); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(measureSheet).observe($('panel'));
}

/**
 * A part of the data that did not load is said on the page (citymeter-shell 0.6.0, js/shell/launch.js
 * `citymeter:partial`): what is missing and what that does to the result on screen, with a reload that keeps the
 * address. The words live here, by file: [Thai name, Thai effect, English name, English effect].
 */
const PARTIAL = {
  'data/provinces.geojson': ['กรอบจังหวัด', 'แผนที่ไม่แสดงขอบจังหวัด', 'Province outlines', 'The map shows no province outlines'],
  'basemap': ['แผนที่ฐาน', 'ถนน แหล่งน้ำ และอาคารพื้นหลังอาจไม่แสดง ข้อมูลในแผงและตารางยังใช้ได้', 'Basemap', 'Roads, water and background buildings may be missing; the panel and the table still work'],
  'data/brand-logos.json': ['โลโก้แบรนด์', 'แสดงชื่อแทนโลโก้', 'Brand logos', 'Names are shown instead of logos'],
  'data/venue-logos.json': ['โลโก้สถานที่', 'แสดงชื่อแทนโลโก้', 'Venue logos', 'Names are shown instead of logos'],
  'data/venue-buildings.geojson': ['อาคารของสถานที่', 'ร้านในสถานที่ไม่ถูกจัดเข้าอาคารของสถานที่นั้น', 'Venue buildings', 'Restaurants in a venue are not placed in its building'],
  'parts': ['จุดละเอียดและที่อยู่ของบางจังหวัด', 'จุดของจังหวัดนั้นอาจคลาดได้ราวหนึ่งกิโลเมตร ชื่อและจำนวนยังใช้ได้', 'Exact points and addresses of some provinces', 'Points there may be off by about a kilometre; names and counts still hold'],
  'data/chains.json': ['ทะเบียนร้านเครือ', 'ยอดร้านยังไม่รวมสาขาร้านเครือ และรายชื่อเครือไม่ครบ', 'Chain register', 'Totals leave out chain branches, and the list of chains is incomplete'],
  'data/segments.json': ['ขนาดเครือและชนิดอาหาร', 'ตัวกรองขนาดเครือและชนิดอาหารถูกซ่อน', 'Chain size and food type', 'The chain-size and food-type filters are hidden'],
  'data/release.json': ['วันที่ของทะเบียนร้านเครือ', 'ไม่แสดงวันที่อ่านทะเบียนและวันที่เผยแพร่', 'Chain register dates', 'The register read date and publish date are not shown'],
  'land': ['ทะเบียน Land', 'ไม่แสดงอาคารและสถานที่จากทะเบียน Land', 'Land register', 'Buildings and hosts of the Land register are not shown'],
};
function partial(key) {
  const words = PARTIAL[key];
  if (!words || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('citymeter:partial', {detail: {id: key, label: words[0], effect: words[1], labelEn: words[2], effectEn: words[3]}}));
}

async function init() {
  try {
    // One population (owner 2026-10-28 22:36): the chain register loads with the snapshot, before the first paint.
    const resources = ['data/restaurants.json', 'data/areas.geojson', 'data/districts.geojson', 'data/provinces.geojson', 'data/venue-buildings.geojson', 'data/brand-logos.json', 'data/venue-logos.json', 'data/chains.json', 'data/segments.json', 'data/release.json'];
    const results = await Promise.allSettled(resources.map(r => fetchJSON(r, {timeout: r.includes('restaurants') || r.includes('chains') ? 45000 : 20000})));
    for (const i of [0, 1, 2]) if (results[i].status === 'rejected') throw results[i].reason;
    // A file that did not load is said on the page (citymeter-shell 0.6.0).
    resources.forEach((r, i) => { if (results[i].status === 'rejected') partial(r); });
    for (const i of [1, 2]) if (!validFeatureCollection(results[i].value)) { const e = new Error('Invalid boundary FeatureCollection'); e.resource = resources[i]; e.phase = 'data-schema'; throw e; }
    state.areasGeo = results[1].value; state.districtsGeo = results[2].value;
    state.provincesGeo = results[3].status === 'fulfilled' && validFeatureCollection(results[3].value) ? results[3].value : {type: 'FeatureCollection', features: []};
    state.buildingGeo = results[4].status === 'fulfilled' && validFeatureCollection(results[4].value) ? results[4].value : {type: 'FeatureCollection', features: []};
    state.index = buildAreaIndex(state.areasGeo, state.districtsGeo, state.provincesGeo);
    state.parts = allParts();
    partsOfFile('row', results[0].value);
    state.data = decodeDataset(results[0].value, state.areasGeo);
    registerDataNames({index: state.index, data: state.data});
    if (state.data.dropped) console.warn('Rows outside the frame set', state.data.dropped);
    state.venueById = new Map(state.data.venues.map(v => [v.id, v]));
    state.brandById = new Map(state.data.brands.map(b => [b.id, b]));
    state.hosted = hostedVenueIds(state.buildingGeo);
    // The chain register joins the population: its outlets become rows of the group ‘สาขาร้านเครือ’ (no type, price or
    // rating), rows the owner moved to the register are counted there only, and every province it names is known.
    if (results[7].status === 'fulfilled') { try { state.outletParts = partsOfFile('outlet', results[7].value); state.register = decodeRegister(results[7].value, state.index); } catch (e) { console.warn('Chain register', e); } }
    if (state.register) registerExtraNames({register: state.register});
    else console.warn('Chain register', results[7].reason);
    linkExtras();
    const brandLogos = configureBrandLogos(results[5].status === 'fulfilled' ? results[5].value : {assets: []});
    if (!brandLogos.complete) console.warn('Brand logo registry', brandLogos);
    const venueLogos = configureVenueLogos(results[6].status === 'fulfilled' ? results[6].value : {assets: []});
    if (!venueLogos.complete) console.warn('Venue logo registry', venueLogos);
    if (state.register) {
      registerProvinces(state.register.provinces);
      // A chain's food type (derived from its typed rows, else the register's format) lets its outlets be filtered,
      // mixed and charted with the restaurants (0.7.0); every outlet says how its type was derived.
      state.chainGroups = deriveChainGroups(state.register, {snapshotOf: state.snapshotOf, rows: state.data.rows, groups: state.data.groups});
      state.data.outlets = outletRows(state.register, state.data.groups, {snapshotOf: state.snapshotOf, index: state.index, chainGroups: state.chainGroups});
      state.data.rows = [...state.data.rows, ...state.data.outlets];
      state.data.meta = {...state.data.meta, registerChecked: registerChecked(state.register.meta)};
      // Two dates of the register, said apart (2026-11-09, data/release.json): when the sheet was read, and when that
      // read went on this page. A release file of another register build says nothing.
      const release = results[9]?.status === 'fulfilled' ? results[9].value : null;
      if (release?.register && release.register.outlets === state.register.outlets.length) {
        const day = v => String(v || '').slice(0, 10);
        state.data.meta = {...state.data.meta, registerRead: day(release.register.readAt), published: day(release.publishedAt)};
        setSourceDates({registerRead: day(release.register.readAt), published: day(release.publishedAt)});
      }
    } else state.data.outlets = [];
    // Chain size (0.8.0, register workbook 10_CLASSIFICATION): aligned to the two id arrays of this build; a missing or
    // misaligned file leaves every row unsized and the size filter hidden — never a guessed band.
    state.segments = null;
    if (results[8].status === 'fulfilled') {
      const att = attachSegments(results[8].value, {rows: state.data.rows.filter(r => r.kind !== 'outlet'), outlets: state.data.outlets,
        keys: results[0].value.cols.key, ids: results[7].status === 'fulfilled' && state.register ? results[7].value.cols.id : []});
      if (att.ok) {
        state.segments = {meta: results[8].value.meta, attached: att.attached, lifted: att.lifted};
        state.data.meta = {...state.data.meta, segmentsOn: results[8].value.meta.classifiedOn};
      }
      else console.warn('Segments do not match this build', att);
    } else console.warn('Segments', results[8].reason);
    state.rowById = new Map([...state.data.rows, ...state.data.moved].map(r => [r.id, r]));
    state.coveredIds = new Set(state.data.rows.map(r => r.area).filter(Boolean));
    state.coverage = scopedCoverage();
    // One chain index across both sheets: the brand filter, the chips, the directory and the brand page read it.
    state.chains = buildChainIndex({rows: state.data.rows, brands: state.data.brands, register: state.register});

    const priceCounts = Object.fromEntries(PRICE_BUCKETS.map(b => [b, 0]));
    for (const r of state.data.rows) priceCounts[r.price]++;
    // Only buckets that hold rows are offered (a bucket with no row would always return an empty map).
    options('price', PRICE_BUCKETS.filter(b => priceCounts[b] > 0).map(b => [b, `${PRICE_LABELS[b]} (${num(priceCounts[b])})`]));
    const sizeCounts = Object.fromEntries(SIZE_BANDS.map(b => [b, 0]));
    for (const r of state.data.rows) if (r.size) sizeCounts[r.size]++;
    options('size', SIZE_BANDS.filter(b => sizeCounts[b] > 0).map(b => [b, `${SIZE_SHORT[b]} (${num(sizeCounts[b])})`]));
    $('size').closest('label').hidden = !state.segments;
    // Food taxonomy (0.9.2, at the owner's request of 2026-11-03): offered only when the segments attached.
    $('food').closest('label').hidden = !(state.segments && FOOD.groups.length && foodOptions(state.data.rows));
    const groupCounts = new Map();
    for (const r of state.data.rows) groupCounts.set(r.groupId, (groupCounts.get(r.groupId) || 0) + 1);
    options('group', state.data.groups.filter(g => groupCounts.get(g.id)).map(g => [g.id, `${g.th} (${num(groupCounts.get(g.id))})`]));
    // Every province with restaurants or outlets, most first; the covered seven keep their place at the top.
    const provinceCounts = new Map();
    for (const r of state.data.rows) if (r.province) provinceCounts.set(r.province, (provinceCounts.get(r.province) || 0) + 1);
    const provinceList = [...ALL_PROVINCES].sort((a, b) => Number(isCoveredProvince(b.code)) - Number(isCoveredProvince(a.code)) || (provinceCounts.get(b.code) || 0) - (provinceCounts.get(a.code) || 0));
    options('province', provinceList.filter(p => provinceCounts.get(p.code)).map(p => [p.code, `${p.th} (${num(provinceCounts.get(p.code))})`]));
    // Every chain of both sheets (restaurants + outlets), most rows first.
    options('brand', state.chains.list.map(c => [c.key, `${c.name} (${num(c.count)})`]));
    $('category-items').innerHTML = state.data.groups.map(g => `<span>${cueMarkup(g.series)}${esc(g.th)}</span>`).join('');

    // A link into a register or Land view waits for that data; otherwise the snapshot paints first.
    const opensExtra = EXTRA_PARAMS.some(k => nav.read().has(k));
    if (opensExtra) { await loadExtras(); state.rowsSnapped = 0; } // the first update() below sends the moved points
    restoreFromURL();
    // A link to a place opens on its exact point: its part is waited for a moment, never longer.
    if (openRows().length) await forParts(state.parts.need(partsOf(openRows())));
    $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
    syncEyeToggle();
    try { $('theme').value = localStorage.getItem('citymeter-restaurants-theme') || 'auto'; } catch {}
    applyTheme();
    wireEvents();
    // A name typed opens what it names (js/shell/finder.js; the names of this page: js/find.js).
    state.finder = installFinder({register: FIND, context: async () => { await loadExtras(); return {data: state.data, index: state.index, chains: state.chains, register: state.register, land: state.land}; }, rows: text => filterRows(state.data.rows, {...values(), search: text}).length, unit: 'ร้าน'});
    // A neighbourhood of this kind lies over the view: every shop it counts is on the map, whatever the page put in focus by itself.
    watchZone(open => { if (open && lensOf(values()) === DEFAULT_LENS) $('size').value = ''; update(); });
    update();
    if (state.panel.mode !== 'overview') openMobilePanel();
    state.started = true;
    window.dispatchEvent(new CustomEvent('citymeter:ready'));
    startMap();
    loadExtras().then(() => {
      installExtraLayers();
      // Rows moved into their Land building need a fresh scope array so the map re-sends every point once.
      if (state.rowsSnapped) { state.scopeKey = ''; update(); return; }
      updateSpatialLayers();
      renderPanel();
    }).catch(e => console.warn('Extras', e));
  } catch (e) {
    window.dispatchEvent(new CustomEvent('citymeter:load-error', {detail: {message: 'โหลดข้อมูลร้านอาหารไม่สำเร็จ กรุณาลองอีกครั้ง', resource: e.resource, status: e.status, phase: e.phase || 'startup', diagnostic: e.message}}));
    console.error(e);
  }
}

// Developer hook for live tuning in a browser console (not an API; may change without notice).
window.__citymeter = {state, get map() { return state.map; }, update, fitMap, updateSpatialLayers, applyPreset: (name, opts) => state.map && applyPreset(state.map, name, opts), fitPitched: (b, opts) => state.map && fitPitched(state.map, b, opts), cameraPadding, buildMapStyle, productionLink};

init();
