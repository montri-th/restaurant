/**
 * Chain-register outlets on the map: one dot per outlet with a selected coordinate — never
 * clustered or aggregated, no point for an outlet without one.
 * Outlets that stand at the point of their centre (`hostPoint`) all lie on one spot that is not theirs: one hollow pin
 * per centre says so, and from LOGO_MIN_ZOOM a tag with their number (one outlet alone keeps its logo, framed dashed).
 *
 * Drawn on the same map as the restaurant snapshot (owner 2026-10-28: show both together): every
 * outlet from REGISTER_MIN_ZOOM as a dot in the snapshot's own views, and the selection of a
 * register view (brand, company, outlet) or of a Land host at every zoom. The two data sets keep
 * their own units — the layer never feeds a snapshot count. Dots use the LDS map data role
 * (`--map-active-layer`, halo `--map-marker-halo`) drawn as a location pin — a shape outside the ten restaurant cue
 * shapes (js/cues.js), so an outlet never reads as a restaurant symbol; the selected outlet adds the selected stroke.
 * With `logos`, from LOGO_MIN_ZOOM up to MAX_LOGOS visible outlets carry their brand logo as a
 * keyboard-reachable button (identity only — a logo does not verify a branch).
 */
import {brandLogoMarkup, getBrandLogo} from './brand-logos.js';
import {hostKey} from './register.js';

const SOURCE = 'register-outlets', DOTS = 'register-dots', SELECTED = 'register-selected', HIT = 'register-hit', ICON = 'register-pin';
const HOST_SOURCE = 'register-centres', HOST_DOTS = 'register-centre-dots', HOST_HIT = 'register-centre-hit', HOST_ICON = 'register-centre-pin';
export const REGISTER_LAYERS = Object.freeze({source: SOURCE, dots: DOTS, selected: SELECTED, hit: HIT, hostSource: HOST_SOURCE, hostDots: HOST_DOTS, hostHit: HOST_HIT});
export const LOGO_MIN_ZOOM = 15;
/** Every outlet shows from this zoom in the snapshot's own views (city scale; the selection of a register view at every zoom). */
export const REGISTER_MIN_ZOOM = 11;
export const MAX_LOGOS = 60;
const NONE = ['==', ['get', 'i'], -1];

function cssVar(name, fallback) {
  const v = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() : '';
  return v || fallback;
}
const colors = () => ({fill: cssVar('--map-active-layer', '#347DA8'), halo: cssVar('--map-marker-halo', '#FFFFFF'), selected: cssVar('--map-selected-stroke', '#176B82')});

/** Filter expression for a register selection: {brand, company, ids} (indexes) or all. */
export function registerFilter({brand = null, company = null, ids = null} = {}) {
  if (ids) return ['in', ['get', 'i'], ['literal', [...ids]]];
  if (Number.isInteger(brand)) return ['==', ['get', 'b'], brand];
  if (Number.isInteger(company)) return ['==', ['get', 'c'], company];
  return true;
}

/** The same selection as a test of one outlet (the centres' signs are grouped here, not by the map). */
export function registerMatch({brand = null, company = null, ids = null} = {}) {
  if (ids) { const set = ids instanceof Set ? ids : new Set(ids); return o => set.has(o.index); }
  if (Number.isInteger(brand)) return o => o.brand.index === brand;
  if (Number.isInteger(company)) return o => o.company?.index === company;
  return () => true;
}

/** One group per centre whose point outlets stand at: [{key, host, longitude, latitude, outlets}], for the outlets a selection holds. */
export function hostGroups(outlets, match = () => true) {
  const groups = new Map();
  for (const o of outlets) {
    if (!o.hostPoint || !o.hasPoint || !match(o)) continue;
    const key = hostKey(o), g = groups.get(key);
    if (g) g.outlets.push(o); else groups.set(key, {key, host: o.host, longitude: o.longitude, latitude: o.latitude, outlets: [o]});
  }
  return [...groups.values()];
}

/** Pin sizes: a register selection reads at country zoom; every outlet in the snapshot's views stays smaller than a restaurant symbol. */
const SIZE = Object.freeze({
  selection: ['interpolate', ['linear'], ['zoom'], 4, 0.32, 9, 0.48, 13, 0.7, 16, 0.92, 18, 1.15],
  // Quiet (every outlet, snapshot views): a small mark at city zoom that grows into a pin as the streets appear —
  // thousands of outlets never flood a phone screen (at the owner's request of 2026-10-28).
  quiet: ['interpolate', ['linear'], ['zoom'], 11, 0.2, 13, 0.3, 14.5, 0.46, 16, 0.6, 18, 0.8],
});
/** Quiet marks fade in with zoom; a selection is always fully opaque. */
const OPACITY = Object.freeze({selection: 1, quiet: ['interpolate', ['linear'], ['zoom'], 11, 0.55, 14, 0.8, 15.5, 1]});

/** Signed distance (px, negative inside) to a convex polygon given counter-clockwise or clockwise. */
function polygonDistance(px, py, pts) {
  let d = Infinity, inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    const ex = xi - xj, ey = yi - yj, wx = px - xj, wy = py - yj;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t));
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside ? -d : d;
}

/**
 * Location pin (head + point) as an SDF icon — MapLibre reads alpha as distance (edge at 0.75, 1/8 per pixel, as
 * TinySDF writes it), so the colour and the halo come from the paint properties of either theme. The point of the
 * pin sits PIN_TIP css px below the image centre; the layer offsets the icon so the point marks the outlet.
 */
const PIN_TIP = 5.5;
/** hollow: the same pin with an open head — the point of a centre, not of an outlet. */
function pinImage(size = 40, hollow = false) {
  const data = new Uint8ClampedArray(size * size * 4);
  const head = [20, 15, 8], point = [[12.6, 18.5], [27.4, 18.5], [20, 31]];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = x + 0.5, py = y + 0.5;
    const solid = Math.min(Math.hypot(px - head[0], py - head[1]) - head[2], polygonDistance(px, py, point));
    const outside = hollow ? Math.max(solid, 5 - Math.hypot(px - head[0], py - head[1])) : solid;
    const i = (y * size + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.max(0, Math.min(255, Math.round(255 * (0.75 - outside / 8))));
  }
  return {width: size, height: size, data};
}

export function installRegisterLayer(map, register, {beforeId, onSelect, onSelectGroup} = {}) {
  const pointsNow = () => ({type: 'FeatureCollection', features: register.outlets.filter(o => o.hasPoint && !o.hostPoint).map(o => ({type: 'Feature', id: o.index,
    geometry: {type: 'Point', coordinates: [o.longitude, o.latitude]}, properties: {i: o.index, b: o.brand.index, c: o.company ? o.company.index : -1}}))});
  const before = beforeId && map.getLayer(beforeId) ? beforeId : undefined;
  map.addSource(SOURCE, {type: 'geojson', data: pointsNow()});
  if (!map.hasImage(ICON)) map.addImage(ICON, pinImage(), {sdf: true, pixelRatio: 2});
  const c = colors();
  // The selected outlet: a ring in the selected stroke under its pin.
  map.addLayer({id: SELECTED, type: 'circle', source: SOURCE, filter: NONE, layout: {visibility: 'none'},
    paint: {'circle-color': c.fill, 'circle-opacity': 0, 'circle-stroke-color': c.selected, 'circle-stroke-width': 3,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 6, 13, 9, 18, 13]}}, before);
  // Pins that ignore placement are not in the query index: an invisible circle per outlet carries clicks and
  // the logo layout (same filter and zoom range as the pins).
  map.addLayer({id: HIT, type: 'circle', source: SOURCE, filter: NONE, layout: {visibility: 'none'},
    paint: {'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 3, 13, 5, 18, 8], 'circle-opacity': 0, 'circle-stroke-width': 0}}, before);
  // One pin per outlet: overlap allowed and placement ignored, so no outlet is ever dropped or merged.
  map.addLayer({id: DOTS, type: 'symbol', source: SOURCE, filter: NONE,
    layout: {visibility: 'none', 'icon-image': ICON, 'icon-size': SIZE.selection, 'icon-offset': [0, -PIN_TIP], 'icon-allow-overlap': true, 'icon-ignore-placement': true},
    paint: {'icon-color': c.fill, 'icon-halo-color': c.halo, 'icon-halo-width': 1.2, 'icon-opacity': OPACITY.selection}}, before);
  // The centres outlets stand at: one hollow pin each, drawn from the groups of the current selection.
  map.addSource(HOST_SOURCE, {type: 'geojson', data: {type: 'FeatureCollection', features: []}});
  if (!map.hasImage(HOST_ICON)) map.addImage(HOST_ICON, pinImage(40, true), {sdf: true, pixelRatio: 2});
  map.addLayer({id: HOST_HIT, type: 'circle', source: HOST_SOURCE, layout: {visibility: 'none'},
    paint: {'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 4, 13, 7, 18, 10], 'circle-opacity': 0, 'circle-stroke-width': 0}}, before);
  map.addLayer({id: HOST_DOTS, type: 'symbol', source: HOST_SOURCE,
    layout: {visibility: 'none', 'icon-image': HOST_ICON, 'icon-size': SIZE.selection, 'icon-offset': [0, -PIN_TIP], 'icon-allow-overlap': true, 'icon-ignore-placement': true},
    paint: {'icon-color': c.fill, 'icon-halo-color': c.halo, 'icon-halo-width': 1.2, 'icon-opacity': OPACITY.selection}}, before);

  let visible = false, selected = null, markers = [], disposed = false, filter = NONE, logosOn = true, groups = [], groupsOf = '';
  const outlets = register.outlets;

  function clearMarkers() { for (const m of markers) m.remove(); markers = []; }
  function layoutLogos() {
    clearMarkers();
    if (!visible || !logosOn || disposed || map.getZoom() < LOGO_MIN_ZOOM || typeof maplibregl === 'undefined') return;
    const seen = new Set();
    const hits = map.queryRenderedFeatures({layers: [HIT]}).map(f => outlets[f.properties.i]).filter(o => o && !seen.has(o.id) && seen.add(o.id) && getBrandLogo(o.brand));
    for (const o of hits.slice(0, MAX_LOGOS)) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'register-logo-pin' + (o.index === selected ? ' is-selected' : '');
      el.setAttribute('aria-label', `${o.brand.name}${o.name && o.name !== o.brand.name ? ` ${o.name}` : ''} — สาขาเครือ`);
      el.innerHTML = brandLogoMarkup(o.brand, {size: 'xs'});
      el.addEventListener('click', e => { e.stopPropagation(); onSelect?.(o); });
      markers.push(new maplibregl.Marker({element: el, anchor: 'bottom', offset: [0, -8]}).setLngLat([o.longitude, o.latitude]).addTo(map));
    }
    // A centre's tag: how many outlets stand at its point, or the logo of the only one.
    const near = new Set(map.queryRenderedFeatures({layers: [HOST_HIT]}).map(f => f.properties.g));
    for (const i of [...near].slice(0, MAX_LOGOS)) {
      const g = groups[i];
      if (!g) continue;
      const el = document.createElement('button'), only = g.outlets.length === 1 ? g.outlets[0] : null, name = g.host?.th || '';
      el.type = 'button';
      el.className = 'register-logo-pin is-centre' + (g.outlets.some(o => o.index === selected) ? ' is-selected' : '');
      el.setAttribute('aria-label', only ? `${only.brand.name}${only.name && only.name !== only.brand.name ? ` ${only.name}` : ''} — จุดของศูนย์` : `${name ? `${name} · ` : ''}${g.outlets.length.toLocaleString('th-TH')} ร้านที่จุดของศูนย์`);
      if (only && getBrandLogo(only.brand)) el.innerHTML = brandLogoMarkup(only.brand, {size: 'xs'});
      else el.textContent = only ? only.brand.name : `${g.outlets.length.toLocaleString('th-TH')} ร้าน`;
      el.addEventListener('click', e => { e.stopPropagation(); onSelectGroup?.(g); });
      markers.push(new maplibregl.Marker({element: el, anchor: 'bottom', offset: [0, -8]}).setLngLat([g.longitude, g.latitude]).addTo(map));
    }
  }
  // After a move or a new filter, lay the logos out again once the new view has been drawn: a jump fires moveend
  // before its first frame, and 'idle' never comes while a basemap tile keeps failing — so two timed passes.
  let timers = [];
  const relayout = () => { for (const t of timers) clearTimeout(t); timers = [80, 700].map(ms => setTimeout(() => { if (!disposed) layoutLogos(); }, ms)); };
  const onMoveEnd = relayout;
  map.on('moveend', onMoveEnd);
  // The outlet source is indexed in a worker; the first logo pass can come before its tiles exist.
  const onSourceData = e => { if ((e.sourceId === SOURCE || e.sourceId === HOST_SOURCE) && e.isSourceLoaded && visible && !disposed) relayout(); };
  map.on('sourcedata', onSourceData);

  /** quiet: every outlet of a wide scope (small translucent marks at city zoom); logos: brand logos from LOGO_MIN_ZOOM. */
  function update({show = false, selection = {}, selectedIndex = null, minZoom = 0, logos = true, quiet = false} = {}) {
    if (disposed) return;
    visible = Boolean(show);
    logosOn = Boolean(logos);
    selected = Number.isInteger(selectedIndex) ? selectedIndex : null;
    filter = registerFilter(selection);
    const wanted = JSON.stringify(selection);
    if (visible && wanted !== groupsOf) {
      groupsOf = wanted; groups = hostGroups(outlets, registerMatch(selection));
      map.getSource(HOST_SOURCE)?.setData({type: 'FeatureCollection', features: groups.map((g, i) => ({type: 'Feature', geometry: {type: 'Point', coordinates: [g.longitude, g.latitude]}, properties: {g: i, n: g.outlets.length}}))});
    }
    const col = colors();
    for (const id of [DOTS, SELECTED, HIT, HOST_DOTS, HOST_HIT]) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    for (const id of [HOST_DOTS, HOST_HIT]) if (map.getLayer(id)) map.setLayerZoomRange(id, Math.max(0, minZoom), 24);
    if (map.getLayer(HOST_DOTS)) { map.setLayoutProperty(HOST_DOTS, 'icon-size', quiet ? SIZE.quiet : SIZE.selection); map.setPaintProperty(HOST_DOTS, 'icon-opacity', quiet ? OPACITY.quiet : OPACITY.selection); map.setPaintProperty(HOST_DOTS, 'icon-color', col.fill); map.setPaintProperty(HOST_DOTS, 'icon-halo-color', col.halo); }
    for (const id of [DOTS, HIT]) if (map.getLayer(id)) { map.setLayerZoomRange(id, Math.max(0, minZoom), 24); map.setFilter(id, filter); }
    if (map.getLayer(DOTS)) { map.setLayoutProperty(DOTS, 'icon-size', quiet ? SIZE.quiet : SIZE.selection); map.setPaintProperty(DOTS, 'icon-opacity', quiet ? OPACITY.quiet : OPACITY.selection); map.setPaintProperty(DOTS, 'icon-color', col.fill); map.setPaintProperty(DOTS, 'icon-halo-color', col.halo); }
    if (map.getLayer(SELECTED)) { map.setFilter(SELECTED, selected == null ? NONE : ['==', ['get', 'i'], selected]); map.setPaintProperty(SELECTED, 'circle-stroke-color', col.selected); }
    layoutLogos();
    if (visible) relayout();
  }
  /** Outlet under a screen point (6 px tolerance), nearest first; null when the layer is hidden. */
  /** The exact points of some outlets have come (js/shell/parts.js): the next update draws them. */
  function moved() { map.getSource(SOURCE)?.setData(pointsNow()); groupsOf = ''; }
  function hitTest(point) {
    if (!visible || disposed || !map.getLayer(HIT)) return null;
    const box = [[point.x - 6, point.y - 6], [point.x + 6, point.y + 6]];
    const hits = map.queryRenderedFeatures(box, {layers: [SELECTED, HIT].filter(id => map.getLayer(id))});
    if (!hits.length) return null;
    let best = null, bd = Infinity;
    for (const f of hits) {
      const o = outlets[f.properties.i];
      if (!o) continue;
      const p = map.project([o.longitude, o.latitude]), d = Math.hypot(p.x - point.x, p.y - point.y);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  /** The centre under a screen point whose point outlets stand at ({host, outlets, …}), or null. */
  function hostAt(point) {
    if (!visible || disposed || !map.getLayer(HOST_HIT)) return null;
    const hits = map.queryRenderedFeatures([[point.x - 4, point.y - 4], [point.x + 4, point.y + 4]], {layers: [HOST_HIT]});
    return hits.length ? groups[hits[0].properties.g] || null : null;
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const t of timers) clearTimeout(t);
    clearMarkers();
    map.off('moveend', onMoveEnd);
    map.off('sourcedata', onSourceData);
    for (const id of [SELECTED, DOTS, HIT, HOST_DOTS, HOST_HIT]) if (map.getLayer(id)) map.removeLayer(id);
    for (const id of [SOURCE, HOST_SOURCE]) if (map.getSource(id)) map.removeSource(id);
    for (const id of [ICON, HOST_ICON]) if (map.hasImage?.(id)) map.removeImage(id);
  }
  return {update, moved, hitTest, hostAt, dispose, get visible() { return visible; }, get minZoom() { return map.getLayer(DOTS)?.minzoom ?? 0; }};
}
