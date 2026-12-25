import {LOOK} from './look.js';
/**
 * Host buildings of venue candidates — shown at venue level only.
 *
 * Source: the host-building footprints and CityMETER building parts of the
 * Luxury Brands release (OpenStreetMap original geometry, ODbL 1.0; heights per
 * CityMETER production CmDatasetBuilding3dPlugin, 3 m display fallback), joined to
 * this sheet's venue candidates by an exact normalized name/alias match
 * (scripts/build-data.py). A restaurant's link to a venue is its own name
 * mentioning the venue, so the building is drawn only when a venue (or a store
 * naming one) is open — never as a claim that a given restaurant is inside it,
 * and never inferred by proximity.
 */
/** Layer ids, exported so the massing tiers can be inserted BEFORE the host extrusion (draw order = depth order). */
export const HOST_LAYERS = Object.freeze({extrusion: 'restaurant-venue-buildings-3d', outline: 'restaurant-venue-buildings-outline', source: 'restaurant-venue-buildings'});
/** The Land host buildings (registry Land datasets, js/land.js) — a second instance with its own ids. */
export const LAND_LAYERS = Object.freeze({extrusion: 'land-host-buildings-3d', outline: 'land-host-buildings-outline', source: 'land-host-buildings'});

function list(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') { try { const v = JSON.parse(value); return Array.isArray(v) ? v : []; } catch { return []; } }
  return [];
}

function colors(theme) {
  const dark = theme === 'dark';
  const style = typeof document !== 'undefined' && typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement) : null;
  return {
    fill: style?.getPropertyValue('--map-active-layer').trim() || (dark ? '#65B6DB' : '#347DA8'),
    ink: style?.getPropertyValue('--map-selected-stroke').trim() || (dark ? '#68C4E2' : '#176B82'),
  };
}

/** A building's height in a few words (no caveat clause — owner 2026-11-03 11:04; a model estimate still says so). */
export function buildingHeightLabel(properties = {}) {
  if (properties.height_status === 'model_height_review') return 'ความสูงแบบจำลองรอตรวจ';
  if (properties.height_status === 'unknown_display_fallback') return properties.render_as === 'outline' ? 'ความสูงตามส่วนอาคาร' : 'ไม่มีข้อมูลความสูง';
  const top = Number(properties.height_m), base = Number(properties.base_m) || 0;
  if (!Number.isFinite(top)) return 'ไม่มีข้อมูลความสูง';
  const label = new Intl.NumberFormat('th-TH', {maximumFractionDigits: 2});
  if (properties.geometry_role === 'host_building_part_not_shop_unit') return `ส่วนอาคาร ${label.format(base)}–${label.format(top)} ม.`;
  return `${properties.height_status === 'citymeter_model_estimate' ? 'สูงประมาณ' : 'สูง'} ${label.format(top)} ม.`;
}

/** venue ids that have a host building in this data set. */
export function hostedVenueIds(geojson) {
  const ids = new Set();
  for (const f of geojson?.features || []) for (const id of list(f.properties?.venue_ids)) ids.add(id);
  return ids;
}

/**
 * options.ids = {source, extrusion, outline} installs a second, independent instance (the Land host
 * buildings of js/land.js use it); options.outlineRole = the geometry_role drawn as an outline.
 */
export function installVenueBuildings(map, geojson, options = {}) {
  if (!map || typeof map.addSource !== 'function') throw new TypeError('A MapLibre map is required');
  const SOURCE = options.ids?.source || HOST_LAYERS.source, EXTRUSION = options.ids?.extrusion || HOST_LAYERS.extrusion, OUTLINE = options.ids?.outline || HOST_LAYERS.outline;
  const outlineRole = options.outlineRole || 'host_building_footprint_not_shop_unit';
  const originals = geojson?.type === 'FeatureCollection' && Array.isArray(geojson.features)
    ? geojson.features.filter(f => f?.geometry && ['Polygon', 'MultiPolygon'].includes(f.geometry.type)) : [];
  let venueIds = new Set(options.venueIds || []), enabled = options.enabled !== false, theme = options.theme || 'light', disposed = false, displayed = [];
  const onSelect = typeof options.onSelect === 'function' ? options.onSelect : null;
  const before = options.beforeId && map.getLayer(options.beforeId) ? options.beforeId : undefined;
  map.addSource(SOURCE, {type: 'geojson', data: {type: 'FeatureCollection', features: []},
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · CityMETER'});
  const palette = colors(theme), shaper = LOOK.shaper(map);
  map.addLayer({id: EXTRUSION, type: 'fill-extrusion', source: SOURCE, minzoom: 14, filter: ['==', ['get', 'render_as'], 'extrusion'],
    layout: {visibility: enabled ? 'visible' : 'none'},
    paint: {'fill-extrusion-color': palette.fill, 'fill-extrusion-height': ['get', 'display_height_m'], 'fill-extrusion-base': ['get', 'display_base_m'],
      'fill-extrusion-opacity': LOOK.place.opacity, 'fill-extrusion-vertical-gradient': true}}, before);
  map.addLayer({id: OUTLINE, type: 'line', source: SOURCE, minzoom: 12, filter: ['==', ['get', 'geometry_role'], outlineRole],
    layout: {visibility: enabled ? 'visible' : 'none'},
    paint: {'line-color': palette.ink, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, .6, 17, 1.5]}}, before);

  function update(next = {}) {
    if (disposed) return displayed.length;
    if ('venueIds' in next) venueIds = new Set(next.venueIds || []);
    if ('enabled' in next) enabled = Boolean(next.enabled);
    if ('theme' in next) theme = next.theme || 'light';
    displayed = originals.filter(f => list(f.properties?.venue_ids).some(id => venueIds.has(id)))
      .map(f => ({...f, properties: {...f.properties, height_label: buildingHeightLabel(f.properties)}}));
    // The walls get the corner of the buildings round them (js/look.js); an outline on the ground keeps the source's line.
    map.getSource(SOURCE)?.setData({type: 'FeatureCollection', features: displayed.map(f => (f.properties.render_as === 'extrusion' ? shaper.shaped(f) : f))});
    const p = colors(theme);
    if (map.getLayer(EXTRUSION)) { map.setLayoutProperty(EXTRUSION, 'visibility', enabled ? 'visible' : 'none'); map.setPaintProperty(EXTRUSION, 'fill-extrusion-color', p.fill); }
    if (map.getLayer(OUTLINE)) { map.setLayoutProperty(OUTLINE, 'visibility', enabled ? 'visible' : 'none'); map.setPaintProperty(OUTLINE, 'line-color', p.ink); }
    return displayed.length;
  }
  /** Venue ids of the host building under a screen point (style layers), or []. */
  function hitTest(point) {
    if (!enabled || disposed) return [];
    const hits = map.queryRenderedFeatures([point.x, point.y], {layers: [EXTRUSION, OUTLINE].filter(id => map.getLayer(id))});
    return hits.length ? list(hits[0].properties?.venue_ids) : [];
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const layer of [OUTLINE, EXTRUSION]) if (map.getLayer(layer)) map.removeLayer(layer);
    if (map.getSource(SOURCE)) map.removeSource(SOURCE);
  }
  /** Features currently drawn — used to keep OSM massing from swallowing them and for framing. */
  function displayedFeatures() { return disposed || !enabled ? [] : displayed.slice(); }
  update();
  return {update, hitTest, displayedFeatures, dispose, onSelect};
}
